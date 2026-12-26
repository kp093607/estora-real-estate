"""Agent showcase and admin CRUD views."""
from django.db.models import Count, Q
from rest_framework import filters, viewsets
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser

from common.permissions import IsAdminOrReadOnly
from .models import AgentProfile
from .serializers import AgentProfileSerializer


class AgentViewSet(viewsets.ModelViewSet):
    """GET / POST / PUT / PATCH / DELETE /api/agents/"""

    serializer_class = AgentProfileSerializer
    permission_classes = (IsAdminOrReadOnly,)
    parser_classes = (JSONParser, MultiPartParser, FormParser)
    filter_backends = (filters.SearchFilter, filters.OrderingFilter)
    search_fields = (
        "user__first_name",
        "user__last_name",
        "user__email",
        "specialization",
        "office_city",
    )
    ordering_fields = ("experience_years", "created_at", "is_featured")
    pagination_class = None

    def get_queryset(self):
        qs = AgentProfile.objects.select_related("user").annotate(
            properties_count=Count(
                "assigned_properties",
                filter=Q(assigned_properties__status__in=["available", "reserved"]),
            )
        )
        user = self.request.user
        is_admin = bool(
            user and user.is_authenticated and (getattr(user, "role", None) == "admin" or user.is_staff)
        )
        if not is_admin:
            qs = qs.filter(is_active=True)

        city = self.request.query_params.get("city")
        if city:
            qs = qs.filter(office_city__icontains=city.strip())

        featured = self.request.query_params.get("is_featured")
        if featured in ("true", "1"):
            qs = qs.filter(is_featured=True)

        return qs.order_by("-is_featured", "-experience_years", "id")
