from django.db.models import Prefetch

from .models import Category, Product, Variant


def visible_products():
    active_variants = Variant.objects.filter(is_active=True)
    return (
        Product.objects.filter(is_active=True, variants__is_active=True)
        .select_related("category")
        .prefetch_related(Prefetch("variants", queryset=active_variants))
        .distinct()
    )


def visible_categories():
    return Category.objects.filter(
        products__is_active=True, products__variants__is_active=True
    ).distinct()
