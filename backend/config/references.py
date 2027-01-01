from django.db import transaction
from django.utils import timezone


def save_with_reference(instance, prefix, save, *args, **kwargs):
    """Save, then add a code like KT-2027-0001 built from the new ID."""
    with transaction.atomic():
        save(*args, **kwargs)
        if not instance.reference_code:
            year = timezone.localtime(instance.created_at).year
            instance.reference_code = f"{prefix}-{year}-{instance.pk:04d}"
            save(update_fields=["reference_code"])
