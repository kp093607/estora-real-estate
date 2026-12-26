"""Location views: public read, admin write."""
from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from rest_framework import filters, viewsets
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser

from common.permissions import IsAdminOrReadOnly
from .models import Location
from .serializers import LocationSerializer


class LocationViewSet(viewsets.ModelViewSet):
    """GET / POST / PUT / PATCH / DELETE /api/locations/"""

    serializer_class = LocationSerializer
    permission_classes = (IsAdminOrReadOnly,)
    parser_classes = (JSONParser, MultiPartParser, FormParser)
    filter_backends = (filters.SearchFilter, filters.OrderingFilter)
    search_fields = ("name", "state", "country", "tagline")
    ordering_fields = ("display_order", "name", "created_at")
    pagination_class = None

    def get_queryset(self):
        queryset = Location.objects.annotate(
            properties_count=Count(
                "properties",
                filter=Q(properties__status__in=["available", "reserved"]),
            )
        ).order_by("display_order", "name")

        featured = self.request.query_params.get("is_featured")
        if featured in ("true", "1"):
            queryset = queryset.filter(is_featured=True)
        country = self.request.query_params.get("country")
        if country:
            queryset = queryset.filter(country__iexact=country.strip())
        return queryset

    def get_object(self):
        lookup = str(self.kwargs.get("pk", ""))
        qs = self.get_queryset()
        if lookup.isdigit():
            return get_object_or_404(qs, pk=int(lookup))
        return get_object_or_404(qs, slug=lookup)
