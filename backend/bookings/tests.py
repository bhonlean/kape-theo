from datetime import date, time

from django.core.exceptions import ValidationError
from django.db import IntegrityError, transaction
from django.test import TestCase

from .models import BookingRequest, BookingSettings, Package


def make_request(**overrides):
    data = {
        "event_date": date(2027, 3, 20),
        "event_start_time": time(14, 0),
        "event_location": "Clark, Pampanga",
        "customer_name": "Test Customer",
        "customer_email": "test@example.com",
        "customer_phone": "09170000000",
    }
    data.update(overrides)
    return BookingRequest.objects.create(**data)


class ReferenceCodeTests(TestCase):
    def test_code_has_expected_format(self):
        booking = make_request()
        self.assertRegex(booking.reference_code, r"^KT-\d{4}-\d{4}$")

    def test_codes_are_unique(self):
        first = make_request()
        second = make_request()
        self.assertNotEqual(first.reference_code, second.reference_code)

    def test_code_does_not_change_when_saved_again(self):
        booking = make_request()
        original = booking.reference_code
        booking.status = BookingRequest.Status.DECLINED
        booking.save()
        booking.refresh_from_db()
        self.assertEqual(booking.reference_code, original)


class ConfirmedDateTests(TestCase):
    def test_many_pending_requests_can_share_a_date(self):
        make_request()
        make_request()
        self.assertEqual(BookingRequest.objects.count(), 2)

    def test_second_confirmed_request_on_same_date_is_rejected(self):
        make_request(status=BookingRequest.Status.CONFIRMED)
        second = make_request()
        second.status = BookingRequest.Status.CONFIRMED
        with self.assertRaises(ValidationError):
            second.full_clean()

    def test_database_blocks_second_confirmed_request_too(self):
        make_request(status=BookingRequest.Status.CONFIRMED)
        second = make_request()
        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                BookingRequest.objects.filter(pk=second.pk).update(
                    status=BookingRequest.Status.CONFIRMED
                )

    def test_declined_request_does_not_block_a_confirmed_one(self):
        make_request(status=BookingRequest.Status.DECLINED)
        make_request(status=BookingRequest.Status.CONFIRMED)
        self.assertEqual(BookingRequest.objects.count(), 2)


class PackageTests(TestCase):
    def test_regular_package_needs_cups_and_price(self):
        package = Package(name="Broken package")
        with self.assertRaises(ValidationError):
            package.full_clean()

    def test_custom_package_needs_no_price(self):
        package = Package(name="Custom budget", is_custom=True)
        package.full_clean()  # should not raise


class BookingSettingsTests(TestCase):
    def test_only_one_settings_row_exists(self):
        BookingSettings.load()
        BookingSettings.load()
        BookingSettings(min_lead_time_days=7).save()
        self.assertEqual(BookingSettings.objects.count(), 1)


class PublicApiTests(TestCase):
    def test_package_list_shows_only_active_packages_in_order(self):
        Package.objects.create(name="B", cups=50, price=5500, sort_order=2)
        Package.objects.create(name="A", cups=100, price=9500, sort_order=1)
        Package.objects.create(name="Hidden", cups=10,
                               price=1000, is_active=False)

        response = self.client.get("/api/bookings/packages/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual([p["name"] for p in response.json()], ["A", "B"])

    def test_package_list_ignores_a_bad_token(self):
        response = self.client.get(
            "/api/bookings/packages/", HTTP_AUTHORIZATION="Token not-a-real-token"
        )
        self.assertEqual(response.status_code, 200)

    def test_settings_endpoint_returns_lead_time_and_texts(self):
        response = self.client.get("/api/bookings/settings/")

        self.assertEqual(response.status_code, 200)
        self.assertIn("min_lead_time_days", response.json())
        self.assertIn("deposit_text", response.json())
