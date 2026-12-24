import functools
import logging

from django.conf import settings
from django.core.mail import send_mail

logger = logging.getLogger(__name__)


def never_raise(func):
    """A failed email is logged, but it never breaks the booking."""

    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        try:
            return func(*args, **kwargs)
        except Exception:
            logger.exception("Booking email failed: %s", func.__name__)

    return wrapper


def _long_date(day):
    return f"{day:%B} {day.day}, {day.year}"


def _time_text(value):
    return value.strftime("%I:%M %p").lstrip("0")


def _package_text(booking):
    if booking.package is None:
        return "Not specified"
    if booking.cups:
        return f"{booking.package.name} ({booking.cups} cups)"
    return booking.package.name


def _details(booking):
    return (
        f"Reference code: {booking.reference_code}\n"
        f"Event date: {_long_date(booking.event_date)}\n"
        f"Start time: {_time_text(booking.event_start_time)}\n"
        f"Location: {booking.event_location}\n"
        f"Package: {_package_text(booking)}"
    )


def _status_link():
    return f"{settings.FRONTEND_URL}/booking-status"


def _send(subject, message, recipient):
    send_mail(
        subject=subject,
        message=message,
        from_email=None,  # uses DEFAULT_FROM_EMAIL
        recipient_list=[recipient],
    )


@never_raise
def send_request_received_email(booking):
    message = (
        f"Hi {booking.customer_name},\n\n"
        "Thank you for your booking request. We've received it and will get "
        "back to you to confirm.\n\n"
        f"{_details(booking)}\n\n"
        "This is a request, not a confirmed booking yet.\n\n"
        "You can check its status anytime with your reference code and this "
        f"email address:\n{_status_link()}\n\n"
        f"Thank you,\n{settings.BRAND_NAME}"
    )
    _send(
        f"We received your booking request ({booking.reference_code})",
        message,
        booking.customer_email,
    )


@never_raise
def send_new_request_alert_email(booking):
    owner = settings.BOOKING_OWNER_EMAIL
    if not owner:
        return
    message = (
        "A new booking request just came in.\n\n"
        f"{_details(booking)}\n\n"
        f"Customer: {booking.customer_name}\n"
        f"Email: {booking.customer_email}\n"
        f"Phone: {booking.customer_phone}\n"
        f"Notes: {booking.notes.strip() or 'None'}\n\n"
        "Review it in Django admin and set the status to Confirmed or "
        "Declined. The customer is emailed automatically when you change "
        "the status."
    )
    _send(
        f"New booking request {booking.reference_code}: "
        f"{_long_date(booking.event_date)}",
        message,
        owner,
    )


def send_new_request_emails(booking):
    send_request_received_email(booking)
    send_new_request_alert_email(booking)


# What to tell the customer for each status. Pending sends nothing.
STATUS_EMAILS = {
    "confirmed": (
        "Your booking is confirmed",
        "Good news! Your date is confirmed.",
    ),
    "declined": (
        "About your booking request",
        "Sorry, we can't take this request. Message us if you'd like to "
        "try another date.",
    ),
    "cancelled": (
        "Your booking request was cancelled",
        "This request was cancelled. Message us if you'd like to book again.",
    ),
}


@never_raise
def send_status_update_email(booking):
    info = STATUS_EMAILS.get(booking.status)
    if info is None:
        return
    subject_start, intro = info
    message = (
        f"Hi {booking.customer_name},\n\n"
        f"{intro}\n\n"
        f"Status: {booking.get_status_display()}\n"
        f"{_details(booking)}\n\n"
        "Questions? Send us a message on Messenger.\n\n"
        f"Thank you,\n{settings.BRAND_NAME}"
    )
    _send(
        f"{subject_start} ({booking.reference_code})",
        message,
        booking.customer_email,
    )
