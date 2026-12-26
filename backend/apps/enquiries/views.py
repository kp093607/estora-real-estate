"""Enquiry API views with strict role-based scoping."""
from rest_framework import generics, permissions, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response

from .models import PropertyEnquiry
from .serializers import EnquiryAdminUpdateSerializer, PropertyEnquirySerializer


class EnquiryListCreateView(generics.ListCreateAPIView):
    """
    GET /api/enquiries/ — returns scoped enquiries for authenticated users
      (Customer -> own enquiries; Agent -> assigned enquiries; Admin -> all enquiries)
    POST /api/enquiries/ — public or authenticated enquiry submission
    """

    serializer_class = PropertyEnquirySerializer

    def get_permissions(self):
        if self.request.method == "POST":
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        base_qs = PropertyEnquiry.objects.select_related(
            "property", "property__location", "assigned_agent", "assigned_agent__user", "user"
        )
        role = getattr(user, "role", None)
        if role == "admin" or user.is_staff or user.is_superuser:
            qs = base_qs
        elif role == "agent":
            agent_profile = getattr(user, "agent_profile", None)
            qs = base_qs.filter(assigned_agent=agent_profile) if agent_profile else base_qs.none()
        else:
            qs = base_qs.filter(user=user)

        status_filter = self.request.query_params.get("status")
        if status_filter:
            qs = qs.filter(status=status_filter)
        return qs.order_by("-created_at")


class EnquiryDetailUpdateView(generics.RetrieveUpdateAPIView):
    """GET / PATCH /api/enquiries/<id>/"""

    permission_classes = (permissions.IsAuthenticated,)
    queryset = PropertyEnquiry.objects.select_related(
        "property", "property__location", "assigned_agent", "assigned_agent__user", "user"
    )

    def get_serializer_class(self):
        if self.request.method in ("PATCH", "PUT"):
            return EnquiryAdminUpdateSerializer
        return PropertyEnquirySerializer

    def check_object_permissions(self, request, obj):
        super().check_object_permissions(request, obj)
        user = request.user
        role = getattr(user, "role", None)
        if role == "admin" or user.is_staff or user.is_superuser:
            return
        if role == "agent":
            agent_profile = getattr(user, "agent_profile", None)
            if agent_profile and obj.assigned_agent_id == agent_profile.id:
                return
            raise PermissionDenied("You may only manage enquiries assigned to you.")
        if request.method in ("GET",) and obj.user_id == user.id:
            return
        raise PermissionDenied("Customers cannot modify enquiry workflow state.")

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", True)
        instance = self.get_object()
        role = getattr(request.user, "role", None)
        # Prevent non-admin agents from reassigning enquiries to another agent
        if role == "agent" and "assigned_agent" in request.data and not request.user.is_staff:
            raise PermissionDenied("Only administrators can reassign enquiries.")
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            PropertyEnquirySerializer(instance, context={"request": request}).data,
            status=status.HTTP_200_OK,
        )
