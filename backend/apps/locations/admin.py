from django.contrib import admin
from .models import Location


@admin.register(Location)
class LocationAdmin(admin.ModelAdmin):
    list_display = ("name", "state", "country", "is_featured", "display_order")
    list_filter = ("country", "is_featured")
    prepopulated_fields = {"slug": ("name",)}
    search_fields = ("name", "state", "country")
