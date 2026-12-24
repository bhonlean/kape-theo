from datetime import timedelta

from django.utils import timezone

from .models import BlockedDate, BookingRequest, BookingSettings


def earliest_bookable_date():
    days = BookingSettings.load().min_lead_time_days
    return timezone.localdate() + timedelta(days=days)


def is_date_available(day):
    if BlockedDate.objects.filter(date=day).exists():
        return False
    return not BookingRequest.objects.filter(
        event_date=day, status=BookingRequest.Status.CONFIRMED
    ).exists()


def get_unavailable_dates():
    """Upcoming dates that are blocked or already confirmed for someone."""
    today = timezone.localdate()
    blocked = BlockedDate.objects.filter(
        date__gte=today).values_list("date", flat=True)
    confirmed = BookingRequest.objects.filter(
        status=BookingRequest.Status.CONFIRMED, event_date__gte=today
    ).values_list("event_date", flat=True)
    return sorted(set(blocked) | set(confirmed))
