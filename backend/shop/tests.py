from io import BytesIO

from django.core.files.uploadedfile import SimpleUploadedFile
from django.db import IntegrityError, transaction
from django.db.models import ProtectedError
from django.test import TestCase, override_settings
from PIL import Image
from rest_framework.test import APITestCase

from django.contrib.auth import get_user_model

from .models import Category, Order, Product, Variant
from .services import CheckoutError, place_order

TEST_STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.InMemoryStorage"},
    "staticfiles": {
        "BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage"
    },
}


class ShopModelTests(TestCase):
    def setUp(self):
        self.category = Category.objects.create(name="Beans", slug="beans")
        self.product = Product.objects.create(
            category=self.category, name="House Blend", slug="house-blend"
        )

    def make_variant(self, **changes):
        data = {"product": self.product,
                "name": "250g", "price": 250, "stock": 5}
        data.update(changes)
        return Variant.objects.create(**data)

    def assert_rejected(self, **changes):
        with self.assertRaises(IntegrityError), transaction.atomic():
            self.make_variant(**changes)

    def test_negative_stock_is_rejected(self):
        self.assert_rejected(stock=-1)

    def test_zero_price_is_rejected(self):
        self.assert_rejected(price=0)

    def test_duplicate_variant_name_is_rejected(self):
        self.make_variant()
        self.assert_rejected()

    def test_category_with_products_cannot_be_deleted(self):
        with self.assertRaises(ProtectedError):
            self.category.delete()

    @override_settings(STORAGES=TEST_STORAGES)
    def test_product_image_is_saved_under_products(self):
        buffer = BytesIO()
        Image.new("RGB", (10, 10)).save(buffer, "PNG")
        self.product.image = SimpleUploadedFile("bag.png", buffer.getvalue())
        self.product.save()
        self.assertTrue(self.product.image.name.startswith("products/"))


class ShopApiTests(APITestCase):
    def setUp(self):
        beans = Category.objects.create(name="Beans", slug="beans")
        mugs = Category.objects.create(name="Mugs", slug="mugs")
        Category.objects.create(name="Gear", slug="gear")  # empty

        house = self.make_product(beans, "House Blend", "house-blend")
        house.variants.create(name="250g", price=250, stock=5)
        house.variants.create(name="1kg", price=900, stock=0)
        house.variants.create(name="Old", price=100, is_active=False)

        mug = self.make_product(mugs, "Enamel Mug", "enamel-mug")
        mug.variants.create(name="Standard", price=350, stock=0)

        retired = self.make_product(
            beans, "Retired", "retired", is_active=False)
        retired.variants.create(name="250g", price=200, stock=3)
        self.make_product(beans, "No Variants", "no-variants")

    def make_product(self, category, name, slug, **extra):
        return Product.objects.create(
            category=category, name=name, slug=slug, **extra
        )

    def get_json(self, url):
        response = self.client.get(url)
        self.assertEqual(response.status_code, 200)
        return response.json()

    def test_list_shows_only_sellable_products(self):
        slugs = {p["slug"] for p in self.get_json("/api/shop/products/")}
        self.assertEqual(slugs, {"house-blend", "enamel-mug"})

    def test_list_filters_by_category(self):
        data = self.get_json("/api/shop/products/?category=mugs")
        self.assertEqual([p["slug"] for p in data], ["enamel-mug"])

    def test_detail_hides_inactive_variants(self):
        data = self.get_json("/api/shop/products/house-blend/")
        self.assertEqual([v["name"]
                         for v in data["variants"]], ["250g", "1kg"])
        self.assertEqual(data["from_price"], "250.00")

    def test_sold_out_product_is_flagged(self):
        data = self.get_json("/api/shop/products/enamel-mug/")
        self.assertFalse(data["in_stock"])

    def test_hidden_product_returns_404(self):
        response = self.client.get("/api/shop/products/retired/")
        self.assertEqual(response.status_code, 404)

    def test_empty_categories_are_hidden(self):
        data = self.get_json("/api/shop/categories/")
        self.assertEqual([c["slug"] for c in data], ["beans", "mugs"])

    def test_bad_token_does_not_break_public_pages(self):
        response = self.client.get(
            "/api/shop/products/", HTTP_AUTHORIZATION="Token nope"
        )
        self.assertEqual(response.status_code, 200)


class CartQuoteTests(APITestCase):
    def setUp(self):
        category = Category.objects.create(name="Beans", slug="beans")
        self.product = Product.objects.create(
            category=category, name="House Blend", slug="house-blend"
        )
        self.variant = self.product.variants.create(
            name="250g", price=250, stock=3
        )

    def quote(self, *items):
        return self.client.post(
            "/api/shop/cart/quote/", {"items": list(items)}, format="json"
        )

    def item(self, quantity=1, **extra):
        return {"variant_id": self.variant.id, "quantity": quantity, **extra}

    def test_total_uses_server_prices(self):
        data = self.quote(self.item(2, price="1.00")).json()
        self.assertEqual(data["total"], "500.00")
        self.assertTrue(data["can_checkout"])

    def test_flags_insufficient_stock(self):
        data = self.quote(self.item(4)).json()
        self.assertEqual(data["lines"][0]["issue"], "insufficient_stock")
        self.assertFalse(data["can_checkout"])

    def test_duplicate_lines_are_combined(self):
        data = self.quote(self.item(2), self.item(2)).json()
        self.assertEqual(len(data["lines"]), 1)
        self.assertEqual(data["lines"][0]["issue"], "insufficient_stock")

    def test_flags_sold_out(self):
        self.variant.stock = 0
        self.variant.save()
        data = self.quote(self.item()).json()
        self.assertEqual(data["lines"][0]["issue"], "sold_out")

    def test_hidden_product_is_unavailable(self):
        self.product.is_active = False
        self.product.save()
        line = self.quote(self.item()).json()["lines"][0]
        self.assertEqual(line["issue"], "unavailable")
        self.assertNotIn("product_name", line)

    def test_rejects_bad_input(self):
        self.assertEqual(self.quote().status_code, 400)
        self.assertEqual(self.quote(self.item(0)).status_code, 400)


class PlaceOrderTests(TestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(
            username="buyer@example.com",
            email="buyer@example.com",
            password="Kape-test-123",
        )
        category = Category.objects.create(name="Beans", slug="beans")
        self.product = Product.objects.create(
            category=category, name="House Blend", slug="house-blend"
        )
        self.small = self.product.variants.create(
            name="250g", price=250, stock=5)
        self.large = self.product.variants.create(
            name="1kg", price=900, stock=1)

    def order(self, *lines):
        return place_order(
            user=self.user,
            items=[{"variant_id": v.id, "quantity": q} for v, q in lines],
            customer_name="Ana",
            customer_phone="09170000000",
        )

    def assert_stock(self, variant, expected):
        variant.refresh_from_db()
        self.assertEqual(variant.stock, expected)

    def test_saves_total_code_and_reduces_stock(self):
        order = self.order((self.small, 2), (self.large, 1))
        self.assertEqual(order.total, 1400)
        self.assertTrue(order.reference_code.startswith("KS-"))
        self.assert_stock(self.small, 3)
        self.assert_stock(self.large, 0)

    def test_keeps_price_at_time_of_purchase(self):
        order = self.order((self.small, 1))
        self.small.price = 999
        self.small.save()
        self.assertEqual(order.items.get().unit_price, 250)

    def test_one_bad_line_saves_nothing(self):
        with self.assertRaises(CheckoutError):
            self.order((self.small, 2), (self.large, 2))
        self.assertFalse(Order.objects.exists())
        self.assert_stock(self.small, 5)

    def test_duplicate_lines_cannot_oversell(self):
        with self.assertRaises(CheckoutError):
            self.order((self.small, 3), (self.small, 3))

    def test_hidden_product_is_rejected(self):
        self.product.is_active = False
        self.product.save()
        with self.assertRaises(CheckoutError) as caught:
            self.order((self.small, 1))
        self.assertEqual(caught.exception.problems[0]["issue"], "unavailable")

    def test_empty_order_is_rejected(self):
        with self.assertRaises(CheckoutError):
            self.order()

    def test_ordered_variant_cannot_be_deleted(self):
        self.order((self.small, 1))
        with self.assertRaises(ProtectedError):
            self.small.delete()
