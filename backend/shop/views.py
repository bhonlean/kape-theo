from rest_framework.generics import ListAPIView, RetrieveAPIView

from config.api import PublicReadMixin

from .serializers import (
    CategorySerializer,
    ProductDetailSerializer,
    ProductListSerializer,
)
from .services import visible_categories, visible_products


class CategoryListView(PublicReadMixin, ListAPIView):
    serializer_class = CategorySerializer
    pagination_class = None

    def get_queryset(self):
        return visible_categories()


class ProductListView(PublicReadMixin, ListAPIView):
    serializer_class = ProductListSerializer
    pagination_class = None

    def get_queryset(self):
        products = visible_products()
        category = self.request.query_params.get("category")
        if category:
            products = products.filter(category__slug=category)
        return products


class ProductDetailView(PublicReadMixin, RetrieveAPIView):
    serializer_class = ProductDetailSerializer
    lookup_field = "slug"

    def get_queryset(self):
        return visible_products()
