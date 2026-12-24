from django.urls import path

from .views import (
    BookingLookupView,
    BookingRequestCreateView,
    BookingSettingsView,
    MyBookingRequestsView,
    PackageListView,
    UnavailableDatesView,
)

urlpatterns = [
    path("packages/", PackageListView.as_view()),
    path("settings/", BookingSettingsView.as_view()),
    path("unavailable-dates/", UnavailableDatesView.as_view()),
    path("requests/", BookingRequestCreateView.as_view()),
    path("requests/lookup/", BookingLookupView.as_view()),
    path("requests/mine/", MyBookingRequestsView.as_view()),
]
