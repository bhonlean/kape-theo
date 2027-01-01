from django.urls import path

from .views import (
    CartQuoteView,
    CategoryListView,
    ProductDetailView,
    ProductListView,
)

urlpatterns = [
    path("categories/", CategoryListView.as_view()),
    path("products/", ProductListView.as_view()),
    path("products/<slug:slug>/", ProductDetailView.as_view()),
    path("cart/quote/", CartQuoteView.as_view()),
]
