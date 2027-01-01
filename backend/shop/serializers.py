from rest_framework import serializers

from .models import Category, Product, Variant


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["name", "slug"]


class VariantSerializer(serializers.ModelSerializer):
    in_stock = serializers.SerializerMethodField()

    class Meta:
        model = Variant
        fields = ["id", "name", "price", "in_stock"]

    def get_in_stock(self, variant):
        return variant.stock > 0


class ProductListSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    from_price = serializers.SerializerMethodField()
    in_stock = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = ["name", "slug", "image",
                  "category", "from_price", "in_stock"]

    def get_from_price(self, product):
        # Active variants are already sorted cheapest first
        return f"{product.variants.all()[0].price:.2f}"

    def get_in_stock(self, product):
        return any(variant.stock > 0 for variant in product.variants.all())


class ProductDetailSerializer(ProductListSerializer):
    variants = VariantSerializer(many=True, read_only=True)

    class Meta(ProductListSerializer.Meta):
        fields = ProductListSerializer.Meta.fields + \
            ["description", "variants"]


class CartItemSerializer(serializers.Serializer):
    variant_id = serializers.IntegerField(min_value=1)
    quantity = serializers.IntegerField(min_value=1, max_value=99)


class CartQuoteSerializer(serializers.Serializer):
    items = CartItemSerializer(many=True, allow_empty=False, max_length=50)
