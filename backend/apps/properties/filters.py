"""Django FilterSet for comprehensive property discovery."""
import django_filters
from django.db.models import Q

from .models import Property


class PropertyFilter(django_filters.FilterSet):
    """Supports filtering by location, category, listing type, status, price, bedrooms, bathrooms, and area."""

    location = django_filters.CharFilter(method="filter_location")
    category = django_filters.CharFilter(method="filter_category")
    listing_type = django_filters.CharFilter(field_name="listing_type", lookup_expr="iexact")
    status = django_filters.CharFilter(field_name="status", lookup_expr="iexact")
    min_price = django_filters.NumberFilter(field_name="price", lookup_expr="gte")
    max_price = django_filters.NumberFilter(field_name="price", lookup_expr="lte")
    bedrooms = django_filters.NumberFilter(field_name="bedrooms", lookup_expr="gte")
    bathrooms = django_filters.NumberFilter(field_name="bathrooms", lookup_expr="gte")
    min_area = django_filters.NumberFilter(field_name="area_sqft", lookup_expr="gte")
    max_area = django_filters.NumberFilter(field_name="area_sqft", lookup_expr="lte")
    is_featured = django_filters.BooleanFilter(field_name="is_featured")
    agent = django_filters.NumberFilter(field_name="agent_id")
    search = django_filters.CharFilter(method="filter_search")

    class Meta:
        model = Property
        fields = [
            "location",
            "category",
            "listing_type",
            "status",
            "min_price",
            "max_price",
            "bedrooms",
            "bathrooms",
            "min_area",
            "max_area",
            "is_featured",
            "agent",
        ]

    def filter_location(self, queryset, name, value):
        val = (value or "").strip()
        if not val:
            return queryset
        if val.isdigit():
            return queryset.filter(location_id=int(val))
        return queryset.filter(Q(location__slug__iexact=val) | Q(location__name__icontains=val))

    def filter_category(self, queryset, name, value):
        val = (value or "").strip()
        if not val:
            return queryset
        if val.isdigit():
            return queryset.filter(category_id=int(val))
        return queryset.filter(Q(category__slug__iexact=val) | Q(category__name__icontains=val))

    def filter_search(self, queryset, name, value):
        val = (value or "").strip()
        if not val:
            return queryset
        return queryset.filter(
            Q(title__icontains=val)
            | Q(subtitle__icontains=val)
            | Q(description__icontains=val)
            | Q(neighborhood__icontains=val)
            | Q(address_line__icontains=val)
            | Q(location__name__icontains=val)
            | Q(category__name__icontains=val)
        )
