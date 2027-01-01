from rest_framework.permissions import AllowAny


class PublicReadMixin:
    """Public pages. No login needed, and a stale token must not break them."""

    authentication_classes = []
    permission_classes = [AllowAny]
