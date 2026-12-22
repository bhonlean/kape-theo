from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models, transaction
from django.db.models import Q
from django.utils import timezone


class Package(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    cups = models.PositiveIntegerField(null=True, blank=True)
    price = models.DecimalField(
        max_digits=10, decimal_places=2, null=True, blank=True)
    is_custom = models.BooleanField(
        default=False,
        help_text="Tick for the 'on a budget? we can work it out' option. It needs no cups or price.",
    )
    is_active = models.BooleanField(
        default=True,
        help_text="Untick to hide it from the website without deleting it.",
    )
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "id"]

    def __str__(self):
        return self.name

    def clean(self):
        if not self.is_custom and (self.cups is None or self.price is None):
            raise ValidationError(
                "Regular packages need both cups and a price. Tick 'is custom' for the budget option."
            )


class BookingSettings(models.Model):
    """One row only. The owner edits these values in admin."""

    min_lead_time_days = models.PositiveSmallIntegerField(
        default=14,
        help_text="How many days ahead a request must be made.",
    )
    deposit_text = models.TextField(
        default="Placeholder: deposit details to be confirmed with the owner.",
    )
    travel_area_text = models.TextField(
        default="Placeholder: travel area to be confirmed with the owner.",
    )

    class Meta:
        verbose_name = "booking settings"
        verbose_name_plural = "booking settings"

    def __str__(self):
        return "Booking settings"

    def save(self, *args, **kwargs):
        self.pk = 1  # always the same row, so there is never more than one
        super().save(*args, **kwargs)

    @classmethod
    def load(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj


class BlockedDate(models.Model):
    date = models.DateField(unique=True)
    reason = models.CharField(max_length=200, blank=True)

    class Meta:
        ordering = ["date"]

    def __str__(self):
        return f"{self.date}"


class BookingRequest(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        CONFIRMED = "confirmed", "Confirmed"
        DECLINED = "declined", "Declined"
        CANCELLED = "cancelled", "Cancelled"

    reference_code = models.CharField(
        max_length=20, unique=True, null=True, blank=True, editable=False
    )
    status = models.CharField(
        max_length=10, choices=Status.choices, default=Status.PENDING
    )

    # Optional link to an account (guests have none)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="booking_requests",
    )

    package = models.ForeignKey(
        Package,
        null=True,
        blank=True,
        on_delete=models.PROTECT,
        related_name="booking_requests",
    )
    cups = models.PositiveIntegerField(null=True, blank=True)

    event_date = models.DateField()
    event_start_time = models.TimeField()
    event_location = models.CharField(max_length=255)

    customer_name = models.CharField(max_length=150)
    customer_email = models.EmailField()
    customer_phone = models.CharField(max_length=30)
    notes = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["event_date"],
                condition=Q(status="confirmed"),
                name="one_confirmed_booking_per_date",
                violation_error_message="Another request is already confirmed for this date.",
            )
        ]

    def __str__(self):
        return f"{self.reference_code or 'New'} - {self.customer_name}"

    def save(self, *args, **kwargs):
        with transaction.atomic():
            super().save(*args, **kwargs)
            if not self.reference_code:
                prefix = getattr(settings, "BOOKING_REFERENCE_PREFIX", "KT")
                year = timezone.localtime(self.created_at).year
                self.reference_code = f"{prefix}-{year}-{self.pk:04d}"
                super().save(update_fields=["reference_code"])
