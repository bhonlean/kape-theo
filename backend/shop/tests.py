from io import BytesIO

from django.core.files.uploadedfile import SimpleUploadedFile
from django.db import IntegrityError, transaction
from django.db.models import ProtectedError
from django.test import TestCase, override_settings
from PIL import Image
from rest_framework.test import APITestCase

from .models import Category, Product, Variant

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
