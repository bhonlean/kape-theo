from rest_framework import serializers
from .models import BookingRequest, BookingSettings, Package
from .services import earliest_bookable_date, is_date_available
from django.db import transaction
from .emails import send_new_request_emails


class PackageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Package
        fields = ["id", "name", "description", "cups", "price", "is_custom"]


class BookingSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = BookingSettings
        fields = ["min_lead_time_days", "deposit_text", "travel_area_text"]


class BookingRequestCreateSerializer(serializers.ModelSerializer):
    package = serializers.PrimaryKeyRelatedField(
        queryset=Package.objects.filter(is_active=True),
        error_messages={
            "does_not_exist": "Please choose one of the available packages.",
        },
    )

    class Meta:
        model = BookingRequest
        fields = [
            "reference_code",
            "status",
            "package",
            "cups",
            "event_date",
            "event_start_time",
            "event_location",
            "customer_name",
            "customer_email",
            "customer_phone",
            "notes",
        ]
        read_only_fields = ["reference_code", "status"]

    def validate_event_date(self, value):
        earliest = earliest_bookable_date()
        if value < earliest:
            raise serializers.ValidationError(
                f"Please choose a date on or after {earliest:%B} {earliest.day}, {earliest.year}."
            )
        if not is_date_available(value):
            raise serializers.ValidationError(
                "Sorry, that date is not available. Please choose another date."
            )
        return value

    def validate(self, attrs):
        package = attrs["package"]
        if package.is_custom:
            if not attrs.get("notes", "").strip():
                raise serializers.ValidationError(
                    {"notes": "Please tell us your budget and what you have in mind."}
                )
        else:
            # The package decides the cups, not the browser
            attrs["cups"] = package.cups
        return attrs

    def create(self, validated_data):
        request = self.context["request"]
        if request.user.is_authenticated:
            validated_data["user"] = request.user
        booking = super().create(validated_data)
        # Send emails only after the request is safely saved
        transaction.on_commit(lambda: send_new_request_emails(booking))
        return booking


class BookingLookupSerializer(serializers.Serializer):
    reference_code = serializers.CharField()
    email = serializers.EmailField()


class BookingStatusSerializer(serializers.ModelSerializer):
    package_name = serializers.CharField(
        source="package.name", read_only=True, allow_null=True
    )
    status_label = serializers.CharField(
        source="get_status_display", read_only=True)

    class Meta:
        model = BookingRequest
        fields = [
            "reference_code",
            "status",
            "status_label",
            "event_date",
            "event_start_time",
            "event_location",
            "package_name",
            "cups",
            "created_at",
        ]
