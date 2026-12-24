from django.contrib import admin
from django.db import transaction

from .emails import send_status_update_email
from .models import BlockedDate, BookingRequest, BookingSettings, Package


@admin.register(Package)
class PackageAdmin(admin.ModelAdmin):
    list_display = ("name", "cups", "price", "is_custom",
                    "is_active", "sort_order")
    list_editable = ("is_active", "sort_order")


@admin.register(BlockedDate)
class BlockedDateAdmin(admin.ModelAdmin):
    list_display = ("date", "reason")
    ordering = ("date",)


@admin.register(BookingRequest)
class BookingRequestAdmin(admin.ModelAdmin):
    list_display = (
        "reference_code",
        "customer_name",
        "event_date",
        "package",
        "status",
        "created_at",
    )
    list_filter = ("status", "event_date")
    search_fields = ("reference_code", "customer_name", "customer_email")
    date_hierarchy = "event_date"
    readonly_fields = ("reference_code", "user", "created_at", "updated_at")

    def save_model(self, request, obj, form, change):
        super().save_model(request, obj, form, change)
        # Email the customer only when the status really changed
        if change and "status" in form.changed_data:
            transaction.on_commit(lambda: send_status_update_email(obj))


@admin.register(BookingSettings)
class BookingSettingsAdmin(admin.ModelAdmin):
    def has_add_permission(self, request):
        # Only one settings row is allowed
        return not BookingSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False
