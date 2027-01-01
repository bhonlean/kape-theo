from io import BytesIO

from django.core.files.uploadedfile import SimpleUploadedFile
from django.db import IntegrityError, transaction
from django.db.models import ProtectedError
from django.test import TestCase, override_settings
from PIL import Image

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
