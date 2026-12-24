from datetime import date, time, timedelta
from unittest.mock import patch

from django.contrib import admin
from django.contrib.auth import get_user_model
from django.core import mail
from django.core.exceptions import ValidationError
from django.db import IntegrityError, transaction
from django.test import RequestFactory, TestCase, override_settings
from django.utils import timezone
from rest_framework.authtoken.models import Token

from .admin import BookingRequestAdmin
from .models import BlockedDate, BookingRequest, BookingSettings, Package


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


User = get_user_model()


class BookingRequestApiTests(TestCase):
    url = "/api/bookings/requests/"

    def setUp(self):
        BookingSettings.load()  # default lead time is 14 days
        self.package = Package.objects.create(
            name="100 cups", cups=100, price=9500)
        self.custom = Package.objects.create(
            name="Custom budget", is_custom=True)
        self.good_date = timezone.localdate() + timedelta(days=30)

    def payload(self, **overrides):
        data = {
            "package": self.package.id,
            "event_date": self.good_date.isoformat(),
            "event_start_time": "14:00",
            "event_location": "Clark, Pampanga",
            "customer_name": "Test Customer",
            "customer_email": "test@example.com",
            "customer_phone": "09170000000",
        }
        data.update(overrides)
        return data

    def post(self, data, **extra):
        return self.client.post(
            self.url, data, content_type="application/json", **extra
        )

    def test_guest_can_submit_a_request(self):
        response = self.post(self.payload())

        self.assertEqual(response.status_code, 201)
        body = response.json()
        self.assertRegex(body["reference_code"], r"^KT-\d{4}-\d{4}$")
        self.assertEqual(body["status"], "pending")
        booking = BookingRequest.objects.get(
            reference_code=body["reference_code"])
        self.assertIsNone(booking.user)

    def test_client_cannot_set_status_or_cups_for_a_fixed_package(self):
        response = self.post(self.payload(status="confirmed", cups=999))

        self.assertEqual(response.status_code, 201)
        booking = BookingRequest.objects.get()
        self.assertEqual(booking.status, BookingRequest.Status.PENDING)
        self.assertEqual(booking.cups, 100)

    def test_logged_in_user_is_linked_to_the_request(self):
        user = User.objects.create(
            username="a@example.com", email="a@example.com")
        token = Token.objects.create(user=user)

        response = self.post(
            self.payload(), HTTP_AUTHORIZATION=f"Token {token.key}")

        self.assertEqual(response.status_code, 201)
        self.assertEqual(BookingRequest.objects.get().user, user)

    def test_bad_token_is_treated_as_guest(self):
        response = self.post(
            self.payload(), HTTP_AUTHORIZATION="Token not-real")

        self.assertEqual(response.status_code, 201)
        self.assertIsNone(BookingRequest.objects.get().user)

    def test_date_inside_lead_time_is_rejected(self):
        soon = timezone.localdate() + timedelta(days=3)

        response = self.post(self.payload(event_date=soon.isoformat()))

        self.assertEqual(response.status_code, 400)
        self.assertIn("event_date", response.json())

    def test_blocked_date_is_rejected(self):
        BlockedDate.objects.create(date=self.good_date)

        response = self.post(self.payload())

        self.assertEqual(response.status_code, 400)
        self.assertIn("event_date", response.json())

    def test_date_with_confirmed_booking_is_rejected(self):
        make_request(event_date=self.good_date,
                     status=BookingRequest.Status.CONFIRMED)

        response = self.post(self.payload())

        self.assertEqual(response.status_code, 400)
        self.assertIn("event_date", response.json())

    def test_pending_booking_does_not_block_a_date(self):
        make_request(event_date=self.good_date)

        response = self.post(self.payload())

        self.assertEqual(response.status_code, 201)

    def test_custom_package_needs_notes(self):
        response = self.post(self.payload(package=self.custom.id))
        self.assertEqual(response.status_code, 400)
        self.assertIn("notes", response.json())

        response = self.post(
            self.payload(package=self.custom.id,
                         notes="Budget around 7000 pesos")
        )
        self.assertEqual(response.status_code, 201)
        self.assertIsNone(BookingRequest.objects.get().cups)

    def test_inactive_package_is_rejected(self):
        self.package.is_active = False
        self.package.save()

        response = self.post(self.payload())

        self.assertEqual(response.status_code, 400)
        self.assertIn("package", response.json())

    def test_missing_fields_are_rejected(self):
        response = self.post({})

        self.assertEqual(response.status_code, 400)
        body = response.json()
        for field in ("package", "event_date", "customer_name", "customer_email"):
            self.assertIn(field, body)


class BookingLookupApiTests(TestCase):
    url = "/api/bookings/requests/lookup/"

    def setUp(self):
        self.booking = make_request(customer_email="test@example.com")

    def lookup(self, code, email):
        return self.client.post(
            self.url,
            {"reference_code": code, "email": email},
            content_type="application/json",
        )

    def test_lookup_with_right_code_and_email(self):
        response = self.lookup(
            self.booking.reference_code.lower(), "TEST@example.com")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "pending")
        self.assertEqual(response.json()["status_label"], "Pending")

    def test_wrong_code_or_email_gives_the_same_not_found(self):
        wrong_email = self.lookup(
            self.booking.reference_code, "other@example.com")
        wrong_code = self.lookup("KT-2026-9999", "test@example.com")

        self.assertEqual(wrong_email.status_code, 404)
        self.assertEqual(wrong_code.status_code, 404)
        self.assertEqual(wrong_email.json(), wrong_code.json())

    def test_lookup_hides_contact_details(self):
        body = self.lookup(self.booking.reference_code,
                           "test@example.com").json()

        self.assertNotIn("customer_phone", body)
        self.assertNotIn("customer_email", body)


class UnavailableDatesApiTests(TestCase):
    def test_lists_blocked_and_confirmed_future_dates_only(self):
        today = timezone.localdate()
        blocked = today + timedelta(days=20)
        confirmed = today + timedelta(days=25)
        pending = today + timedelta(days=30)
        BlockedDate.objects.create(date=blocked)
        BlockedDate.objects.create(date=today - timedelta(days=5))  # past
        make_request(event_date=confirmed,
                     status=BookingRequest.Status.CONFIRMED)
        make_request(event_date=pending)

        response = self.client.get("/api/bookings/unavailable-dates/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), [
                         blocked.isoformat(), confirmed.isoformat()])


class MyRequestsApiTests(TestCase):
    url = "/api/bookings/requests/mine/"

    def test_requires_login(self):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, 401)

    def test_returns_only_my_requests(self):
        user = User.objects.create(
            username="a@example.com", email="a@example.com")
        token = Token.objects.create(user=user)
        mine = make_request(user=user)
        make_request()  # a guest request, not mine

        response = self.client.get(
            self.url, HTTP_AUTHORIZATION=f"Token {token.key}")

        self.assertEqual(response.status_code, 200)
        codes = [item["reference_code"] for item in response.json()]
        self.assertEqual(codes, [mine.reference_code])


LOCMEM_MAILERS = {
    "default": {"BACKEND": "django.core.mail.backends.locmem.EmailBackend"}
}


class FakeForm:
    """Stands in for the admin form; only changed_data matters here."""

    def __init__(self, changed_data):
        self.changed_data = changed_data


@override_settings(MAILERS=LOCMEM_MAILERS, BOOKING_OWNER_EMAIL="owner@example.com")
class BookingEmailTests(TestCase):
    def setUp(self):
        BookingSettings.load()
        self.package = Package.objects.create(
            name="100 cups", cups=100, price=9500)
        self.event_date = timezone.localdate() + timedelta(days=30)

    def submit(self, **overrides):
        payload = {
            "package": self.package.id,
            "event_date": self.event_date.isoformat(),
            "event_start_time": "14:00",
            "event_location": "Clark, Pampanga",
            "customer_name": "Test Customer",
            "customer_email": "test@example.com",
            "customer_phone": "09170000000",
        }
        payload.update(overrides)
        with self.captureOnCommitCallbacks(execute=True):
            return self.client.post(
                "/api/bookings/requests/", payload, content_type="application/json"
            )

    def change_status(self, booking, new_status, changed_data=("status",)):
        booking.status = new_status
        model_admin = BookingRequestAdmin(BookingRequest, admin.site)
        request = RequestFactory().post("/")
        with self.captureOnCommitCallbacks(execute=True):
            model_admin.save_model(
                request, booking, FakeForm(list(changed_data)), True)

    def test_new_request_sends_customer_and_owner_emails(self):
        response = self.submit()
        self.assertEqual(response.status_code, 201)
        code = response.json()["reference_code"]

        self.assertEqual(len(mail.outbox), 2)
        customer_mail, owner_mail = mail.outbox
        self.assertEqual(customer_mail.to, ["test@example.com"])
        self.assertIn(code, customer_mail.subject)
        self.assertIn(code, customer_mail.body)
        self.assertIn("/booking-status", customer_mail.body)
        self.assertEqual(owner_mail.to, ["owner@example.com"])
        self.assertIn(code, owner_mail.subject)
        self.assertIn("09170000000", owner_mail.body)

    def test_rejected_request_sends_no_emails(self):
        too_soon = timezone.localdate() + timedelta(days=3)

        response = self.submit(event_date=too_soon.isoformat())

        self.assertEqual(response.status_code, 400)
        self.assertEqual(len(mail.outbox), 0)

    def test_failing_email_does_not_break_the_booking(self):
        with patch("bookings.emails.send_mail", side_effect=OSError("mail server down")):
            with self.assertLogs("bookings.emails", level="ERROR"):
                response = self.submit()

        self.assertEqual(response.status_code, 201)
        self.assertEqual(BookingRequest.objects.count(), 1)

    def test_confirmed_declined_and_cancelled_each_email_the_customer(self):
        for new_status in ("confirmed", "declined", "cancelled"):
            with self.subTest(status=new_status):
                mail.outbox.clear()
                booking = make_request(customer_email="test@example.com")

                self.change_status(booking, new_status)

                self.assertEqual(len(mail.outbox), 1)
                sent = mail.outbox[0]
                self.assertEqual(sent.to, ["test@example.com"])
                self.assertIn(booking.reference_code, sent.subject)
                self.assertIn(booking.get_status_display(), sent.body)

    def test_pending_status_sends_nothing(self):
        booking = make_request(status=BookingRequest.Status.DECLINED)

        self.change_status(booking, "pending")

        self.assertEqual(len(mail.outbox), 0)

    def test_saving_without_a_status_change_sends_nothing(self):
        booking = make_request()
        booking.notes = "Added a note"

        self.change_status(booking, booking.status, changed_data=["notes"])

        self.assertEqual(len(mail.outbox), 0)
