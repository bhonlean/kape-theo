from django.urls import path

from .views import BookingSettingsView, PackageListView

urlpatterns = [
    path("packages/", PackageListView.as_view()),
    path("settings/", BookingSettingsView.as_view()),
]
