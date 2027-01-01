from django.contrib import admin

from .models import Category, Order, OrderItem, Product, Variant


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ["name", "sort_order"]
    list_editable = ["sort_order"]
    prepopulated_fields = {"slug": ["name"]}


class VariantInline(admin.TabularInline):
    model = Variant
    extra = 1


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ["name", "category", "is_active"]
    list_filter = ["category", "is_active"]
    search_fields = ["name"]
    prepopulated_fields = {"slug": ["name"]}
    inlines = [VariantInline]


class ViewOnlyMixin:
    def has_add_permission(self, request, obj=None):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


class OrderItemInline(ViewOnlyMixin, admin.TabularInline):
    model = OrderItem
    fields = ["product_name", "variant_name", "unit_price", "quantity"]


@admin.register(Order)
class OrderAdmin(ViewOnlyMixin, admin.ModelAdmin):
    list_display = ["reference_code", "customer_name",
                    "status", "total", "created_at"]
    list_filter = ["status"]
    search_fields = ["reference_code", "customer_name"]
    inlines = [OrderItemInline]
