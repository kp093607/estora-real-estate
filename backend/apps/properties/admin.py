from django.contrib import admin
from .models import (
    Amenity,
    Property,
    PropertyAmenity,
    PropertyCategory,
    PropertyImage,
    RecentlyViewedProperty,
    SavedProperty,
)


class PropertyImageInline(admin.TabularInline):
    model = PropertyImage
    extra = 1


class PropertyAmenityInline(admin.TabularInline):
    model = PropertyAmenity
    extra = 1


@admin.register(PropertyCategory)
class PropertyCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "display_order")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Amenity)
class AmenityAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "icon_name")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Property)
class PropertyAdmin(admin.ModelAdmin):
    list_display = ("title", "location", "category", "listing_type", "status", "price", "is_featured")
    list_filter = ("listing_type", "status", "location", "category", "is_featured", "is_demo_listing")
    search_fields = ("title", "neighborhood", "location__name")
    prepopulated_fields = {"slug": ("title",)}
    inlines = [PropertyImageInline, PropertyAmenityInline]


admin.site.register(SavedProperty)
admin.site.register(RecentlyViewedProperty)
