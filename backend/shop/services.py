from django.db.models import Prefetch
from .models import Category, Product, Variant
from decimal import Decimal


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


def quote_cart(items):
    quantities = {}
    for item in items:
        variant_id = item["variant_id"]
        quantities[variant_id] = quantities.get(
            variant_id, 0) + item["quantity"]

    variants = (
        Variant.objects.filter(
            id__in=quantities, is_active=True, product__is_active=True
        )
        .select_related("product")
        .in_bulk()
    )

    lines = []
    total = Decimal("0.00")
    for variant_id, quantity in quantities.items():
        variant = variants.get(variant_id)
        if variant is None:
            lines.append({"variant_id": variant_id, "issue": "unavailable"})
            continue

        line_total = variant.price * quantity
        issue = None
        if variant.stock == 0:
            issue = "sold_out"
        elif quantity > variant.stock:
            issue = "insufficient_stock"
        else:
            total += line_total

        lines.append({
            "variant_id": variant_id,
            "product_name": variant.product.name,
            "product_slug": variant.product.slug,
            "variant_name": variant.name,
            "unit_price": f"{variant.price:.2f}",
            "line_total": f"{line_total:.2f}",
            "issue": issue,
            "stock_left": variant.stock if issue else None,
        })

    return {
        "lines": lines,
        "total": f"{total:.2f}",
        "can_checkout": all(line["issue"] is None for line in lines),
    }
