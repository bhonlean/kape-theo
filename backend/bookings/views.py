from rest_framework.authentication import TokenAuthentication
from rest_framework.exceptions import NotFound
from rest_framework.generics import (
    CreateAPIView,
    GenericAPIView,
    ListAPIView,
    RetrieveAPIView,
)
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.authentication import OptionalTokenAuthentication

from .models import BookingRequest, BookingSettings, Package
from .serializers import (
    BookingLookupSerializer,
    BookingRequestCreateSerializer,
    BookingSettingsSerializer,
    BookingStatusSerializer,
    PackageSerializer,
)
from .services import get_unavailable_dates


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


class UnavailableDatesView(PublicReadMixin, APIView):
    def get(self, request):
        return Response(get_unavailable_dates())


class BookingRequestCreateView(CreateAPIView):
    serializer_class = BookingRequestCreateSerializer
    authentication_classes = [OptionalTokenAuthentication]
    permission_classes = [AllowAny]


class BookingLookupView(PublicReadMixin, GenericAPIView):
    serializer_class = BookingLookupSerializer

    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        code = serializer.validated_data["reference_code"].strip().upper()
        email = serializer.validated_data["email"]

        booking = (
            BookingRequest.objects.select_related("package")
            .filter(reference_code=code, customer_email__iexact=email)
            .first()
        )
        if booking is None:
            # Same message for a wrong code and a wrong email, on purpose
            raise NotFound(
                "We couldn't find a request with those details. "
                "Please check your reference code and email."
            )
        return Response(BookingStatusSerializer(booking).data)


class MyBookingRequestsView(ListAPIView):
    serializer_class = BookingStatusSerializer
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAuthenticated]
    pagination_class = None

    def get_queryset(self):
        return BookingRequest.objects.select_related("package").filter(
            user=self.request.user
        )
