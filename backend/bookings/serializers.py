from rest_framework import serializers

from .models import BookingSettings, Package


class PackageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Package
        fields = ["id", "name", "description", "cups", "price", "is_custom"]


class BookingSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = BookingSettings
        fields = ["min_lead_time_days", "deposit_text", "travel_area_text"]
