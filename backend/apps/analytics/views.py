"""Admin Analytics, Customers, Enquiries, and Settings views."""
from django.db.models import Avg, Count, Q, Sum
from django.db.models.functions import TruncMonth
from django.shortcuts import get_object_or_404
from rest_framework import filters, generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import User
from apps.accounts.serializers import UserSerializer
from apps.agents.models import AgentProfile
from apps.enquiries.models import PropertyEnquiry
from apps.enquiries.serializers import EnquiryAdminUpdateSerializer, PropertyEnquirySerializer
from apps.locations.models import Location
from apps.properties.models import Property, PropertyCategory, SavedProperty
from apps.properties.serializers import PropertyListSerializer
from common.permissions import IsAdminRole
from common.storage import get_storage_status


class AdminAnalyticsView(APIView):
    """GET /api/admin/analytics/ — real-time aggregated platform analytics from the database."""

    permission_classes = (IsAdminRole,)

    def get(self, request):
        total_properties = Property.objects.count()
        available_properties = Property.objects.filter(status=Property.Status.AVAILABLE).count()
        reserved_properties = Property.objects.filter(status=Property.Status.RESERVED).count()
        sold_properties = Property.objects.filter(status=Property.Status.SOLD).count()
        rented_properties = Property.objects.filter(status=Property.Status.RENTED).count()
        rental_properties = Property.objects.filter(listing_type=Property.ListingType.RENT).count()
        sale_properties = Property.objects.filter(listing_type=Property.ListingType.SALE).count()

        total_customers = User.objects.filter(role=User.Role.CUSTOMER).count()
        total_agents = AgentProfile.objects.filter(is_active=True).count()
        total_enquiries = PropertyEnquiry.objects.count()
        pending_enquiries = PropertyEnquiry.objects.filter(status=PropertyEnquiry.Status.PENDING).count()
        total_saved = SavedProperty.objects.count()

        portfolio_agg = Property.objects.filter(listing_type=Property.ListingType.SALE).aggregate(
            total_sale_value=Sum("price"),
            avg_sale_price=Avg("price"),
        )

        by_category = list(
            PropertyCategory.objects.annotate(count=Count("properties"))
            .values("id", "name", "slug", "count")
            .order_by("-count", "name")
        )

        by_location = list(
            Location.objects.annotate(
                count=Count("properties"),
                available_count=Count(
                    "properties", filter=Q(properties__status=Property.Status.AVAILABLE)
                ),
            )
            .values("id", "name", "slug", "country", "count", "available_count")
            .order_by("-count", "name")
        )

        by_status = list(
            Property.objects.values("status")
            .annotate(count=Count("id"))
            .order_by("status")
        )

        enquiry_by_status = list(
            PropertyEnquiry.objects.values("status")
            .annotate(count=Count("id"))
            .order_by("status")
        )

        monthly_enquiries = [
            {
                "month": item["month"].strftime("%Y-%m") if item["month"] else "Unknown",
                "count": item["count"],
            }
            for item in (
                PropertyEnquiry.objects.annotate(month=TruncMonth("created_at"))
                .values("month")
                .annotate(count=Count("id"))
                .order_by("month")
            )
        ]

        recent_enquiries = PropertyEnquirySerializer(
            PropertyEnquiry.objects.select_related(
                "property", "property__location", "assigned_agent", "assigned_agent__user"
            ).order_by("-created_at")[:8],
            many=True,
            context={"request": request},
        ).data

        top_viewed_properties = PropertyListSerializer(
            Property.objects.select_related("location", "category", "agent", "agent__user")
            .prefetch_related("images")
            .order_by("-views_count", "-is_featured")[:5],
            many=True,
            context={"request": request},
        ).data

        return Response(
            {
                "summary": {
                    "total_properties": total_properties,
                    "available_properties": available_properties,
                    "reserved_properties": reserved_properties,
                    "sold_properties": sold_properties,
                    "rented_properties": rented_properties,
                    "rental_properties": rental_properties,
                    "sale_properties": sale_properties,
                    "total_customers": total_customers,
                    "total_agents": total_agents,
                    "total_enquiries": total_enquiries,
                    "pending_enquiries": pending_enquiries,
                    "total_saved": total_saved,
                    "total_sale_portfolio_inr": float(portfolio_agg["total_sale_value"] or 0),
                    "avg_sale_price_inr": float(portfolio_agg["avg_sale_price"] or 0),
                },
                "distribution": {
                    "by_category": by_category,
                    "by_location": by_location,
                    "by_status": by_status,
                    "enquiries_by_status": enquiry_by_status,
                    "monthly_enquiries": monthly_enquiries,
                },
                "recent_enquiries": recent_enquiries,
                "top_viewed_properties": top_viewed_properties,
                "system": {
                    "storage": get_storage_status(),
                    "demo_listings_count": Property.objects.filter(is_demo_listing=True).count(),
                    "verified_listings_count": Property.objects.filter(is_verified=True).count(),
                },
            }
        )


class AdminCustomerListView(generics.ListAPIView):
    """GET /api/admin/customers/ — list, search, and filter registered customers."""

    permission_classes = (IsAdminRole,)
    serializer_class = UserSerializer
    filter_backends = (filters.SearchFilter, filters.OrderingFilter)
    search_fields = ("username", "email", "first_name", "last_name", "phone", "profile__city")
    ordering_fields = ("created_at", "email", "username")

    def get_queryset(self):
        qs = (
            User.objects.filter(role=User.Role.CUSTOMER)
            .select_related("profile")
            .annotate(
                saved_count=Count("saved_properties", distinct=True),
                enquiries_count=Count("enquiries", distinct=True),
                viewed_count=Count("recently_viewed_properties", distinct=True),
            )
            .order_by("-created_at")
        )
        is_active = self.request.query_params.get("is_active")
        if is_active in ("true", "1"):
            qs = qs.filter(is_active=True)
        elif is_active in ("false", "0"):
            qs = qs.filter(is_active=False)

        city = self.request.query_params.get("city")
        if city:
            qs = qs.filter(profile__city__icontains=city.strip())
        return qs

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)
        items = page if page is not None else queryset

        serialized = []
        for user_obj in items:
            data = UserSerializer(user_obj, context={"request": request}).data
            data["saved_count"] = getattr(user_obj, "saved_count", 0)
            data["enquiries_count"] = getattr(user_obj, "enquiries_count", 0)
            data["viewed_count"] = getattr(user_obj, "viewed_count", 0)
            serialized.append(data)

        if page is not None:
            return self.get_paginated_response(serialized)
        return Response(serialized)


class AdminCustomerDetailView(APIView):
    """GET / PATCH /api/admin/customers/<id>/"""

    permission_classes = (IsAdminRole,)

    def get(self, request, pk):
        customer = get_object_or_404(User.objects.select_related("profile"), pk=pk, role=User.Role.CUSTOMER)
        data = UserSerializer(customer, context={"request": request}).data
        data["saved_properties"] = [
            {
                "id": sp.property.id,
                "title": sp.property.title,
                "slug": sp.property.slug,
                "location": sp.property.location.name,
                "price": str(sp.property.price),
            }
            for sp in SavedProperty.objects.filter(user=customer).select_related("property", "property__location")
        ]
        data["enquiries"] = PropertyEnquirySerializer(
            PropertyEnquiry.objects.filter(user=customer).select_related("property", "assigned_agent"),
            many=True,
            context={"request": request},
        ).data
        return Response(data)

    def patch(self, request, pk):
        customer = get_object_or_404(User, pk=pk, role=User.Role.CUSTOMER)
        if "is_active" in request.data:
            customer.is_active = bool(request.data["is_active"])
            customer.save(update_fields=["is_active"])
        return Response(UserSerializer(customer, context={"request": request}).data)


class AdminEnquiryListView(generics.ListAPIView):
    """GET /api/admin/enquiries/ — full administrative enquiry queue with filtering."""

    permission_classes = (IsAdminRole,)
    serializer_class = PropertyEnquirySerializer
    filter_backends = (filters.SearchFilter, filters.OrderingFilter)
    search_fields = ("full_name", "email", "phone", "message", "property__title")
    ordering_fields = ("created_at", "status")

    def get_queryset(self):
        qs = PropertyEnquiry.objects.select_related(
            "property", "property__location", "assigned_agent", "assigned_agent__user", "user"
        ).order_by("-created_at")

        status_val = self.request.query_params.get("status")
        if status_val:
            qs = qs.filter(status=status_val)
        enquiry_type = self.request.query_params.get("enquiry_type")
        if enquiry_type:
            qs = qs.filter(enquiry_type=enquiry_type)
        agent_id = self.request.query_params.get("assigned_agent")
        if agent_id and agent_id.isdigit():
            qs = qs.filter(assigned_agent_id=int(agent_id))
        return qs


class AdminEnquiryUpdateView(generics.RetrieveUpdateAPIView):
    """GET / PATCH /api/admin/enquiries/<id>/"""

    permission_classes = (IsAdminRole,)
    queryset = PropertyEnquiry.objects.select_related(
        "property", "property__location", "assigned_agent", "assigned_agent__user", "user"
    )
    serializer_class = EnquiryAdminUpdateSerializer

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            PropertyEnquirySerializer(instance, context={"request": request}).data,
            status=status.HTTP_200_OK,
        )
