from rest_framework.generics import ListAPIView, RetrieveAPIView
from rest_framework.permissions import AllowAny

from .models import BookingSettings, Package
from .serializers import BookingSettingsSerializer, PackageSerializer


class PublicReadMixin:
    """Public pages. No login needed, and a stale token must not break them."""

    authentication_classes = []
    permission_classes = [AllowAny]


class PackageListView(PublicReadMixin, ListAPIView):
    queryset = Package.objects.filter(is_active=True)
    serializer_class = PackageSerializer
    pagination_class = None


class BookingSettingsView(PublicReadMixin, RetrieveAPIView):
    serializer_class = BookingSettingsSerializer

    def get_object(self):
        return BookingSettings.load()
