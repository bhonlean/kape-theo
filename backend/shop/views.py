from rest_framework.generics import GenericAPIView, ListAPIView, RetrieveAPIView
from rest_framework.response import Response

from config.api import PublicReadMixin

from .serializers import (
    CartQuoteSerializer,
    CategorySerializer,
    ProductDetailSerializer,
    ProductListSerializer,
)
from .services import quote_cart, visible_categories, visible_products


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


class CartQuoteView(PublicReadMixin, GenericAPIView):
    serializer_class = CartQuoteSerializer

    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(quote_cart(serializer.validated_data["items"]))
