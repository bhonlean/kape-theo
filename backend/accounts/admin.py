from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import User


class KapeUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (("Contact", {"fields": ("phone",)}),)
    list_display = ("email", "first_name", "is_staff")


admin.site.register(User, KapeUserAdmin)
