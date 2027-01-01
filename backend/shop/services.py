from decimal import Decimal

from django.db import transaction
from django.db.models import Prefetch

from .models import Category, Order, OrderItem, Product, Variant


class CheckoutError(Exception):
    """The order can't be placed. `problems` says which items and why."""

    def __init__(self, problems):
        super().__init__("Some items can't be ordered.")
        self.problems = problems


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


def combine_quantities(items):
    quantities = {}
    for item in items:
        variant_id = item["variant_id"]
        quantities[variant_id] = quantities.get(
            variant_id, 0) + item["quantity"]
    return quantities


def sellable_variants(ids):
    return Variant.objects.filter(
        id__in=ids, is_active=True, product__is_active=True
    ).select_related("product")


def stock_issue(variant, quantity):
    if variant is None:
        return "unavailable"
    if variant.stock == 0:
        return "sold_out"
    if quantity > variant.stock:
        return "insufficient_stock"
    return None


def quote_cart(items):
    quantities = combine_quantities(items)
    variants = sellable_variants(quantities).in_bulk()

    lines = []
    total = Decimal("0.00")
    for variant_id, quantity in quantities.items():
        variant = variants.get(variant_id)
        issue = stock_issue(variant, quantity)
        if variant is None:
            lines.append({"variant_id": variant_id, "issue": issue})
            continue

        line_total = variant.price * quantity
        if issue is None:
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


@transaction.atomic
def place_order(*, user, items, customer_name, customer_phone, notes=""):
    quantities = combine_quantities(items)
    if not quantities:
        raise CheckoutError([])

    # Lock in ID order so two checkouts can't deadlock each other
    locked = sellable_variants(quantities).select_for_update(of=("self",))
    variants = {v.id: v for v in locked.order_by("id")}

    problems = []
    for variant_id, quantity in quantities.items():
        issue = stock_issue(variants.get(variant_id), quantity)
        if issue:
            problems.append({"variant_id": variant_id, "issue": issue})
    if problems:
        raise CheckoutError(problems)

    order = Order.objects.create(
        user=user,
        customer_name=customer_name,
        customer_phone=customer_phone,
        notes=notes,
    )
    for variant_id, quantity in quantities.items():
        variant = variants[variant_id]
        item = OrderItem.objects.create(
            order=order,
            variant=variant,
            product_name=variant.product.name,
            variant_name=variant.name,
            unit_price=variant.price,
            quantity=quantity,
        )
        order.total += item.line_total
        variant.stock -= quantity
        variant.save(update_fields=["stock"])

    order.save(update_fields=["total", "updated_at"])
    return order
