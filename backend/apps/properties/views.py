"""Views for Properties, Categories, Amenities, Property Images, Saved, and Recently Viewed."""
from django.db.models import Count, F, Prefetch, Q
from django.shortcuts import get_object_or_404
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, generics, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from common.permissions import IsAdminOrAssignedAgentWrite, IsAdminOrReadOnly
from .filters import PropertyFilter
from .models import (
    Amenity,
    Property,
    PropertyCategory,
    PropertyImage,
    RecentlyViewedProperty,
    SavedProperty,
)
from .serializers import (
    AmenitySerializer,
    PropertyCategorySerializer,
    PropertyDetailSerializer,
    PropertyImageSerializer,
    PropertyListSerializer,
    PropertyWriteSerializer,
    RecentlyViewedSerializer,
    SavedPropertySerializer,
)


class PropertyCategoryViewSet(viewsets.ModelViewSet):
    """GET / POST / PATCH / DELETE /api/categories/"""

    serializer_class = PropertyCategorySerializer
    permission_classes = (IsAdminOrReadOnly,)
    parser_classes = (JSONParser, MultiPartParser, FormParser)
    pagination_class = None

    def get_queryset(self):
        return PropertyCategory.objects.annotate(
            properties_count=Count(
                "properties",
                filter=Q(properties__status__in=["available", "reserved"]),
            )
        ).order_by("display_order", "name")


class AmenityViewSet(viewsets.ModelViewSet):
    """GET / POST / PATCH / DELETE /api/amenities/"""

    queryset = Amenity.objects.all().order_by("category", "name")
    serializer_class = AmenitySerializer
    permission_classes = (IsAdminOrReadOnly,)
    pagination_class = None


class PropertyViewSet(viewsets.ModelViewSet):
    """Full CRUD + discovery filters + image management for Properties."""

    permission_classes = (IsAdminOrAssignedAgentWrite,)
    parser_classes = (JSONParser, MultiPartParser, FormParser)
    filter_backends = (
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    )
    filterset_class = PropertyFilter
    search_fields = (
        "title",
        "subtitle",
        "description",
        "neighborhood",
        "address_line",
        "location__name",
        "category__name",
    )
    ordering_fields = (
        "price",
        "created_at",
        "area_sqft",
        "bedrooms",
        "views_count",
        "is_featured",
    )
    ordering = ("-is_featured", "-created_at")

    def get_queryset(self):
        return (
            Property.objects.select_related("location", "category", "agent", "agent__user")
            .prefetch_related(
                Prefetch("images", queryset=PropertyImage.objects.order_by("-is_primary", "display_order", "id")),
                "amenities",
            )
            .all()
        )

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return PropertyWriteSerializer
        if self.action == "retrieve":
            return PropertyDetailSerializer
        return PropertyListSerializer

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        user = getattr(self.request, "user", None)
        if user and user.is_authenticated:
            ctx["saved_property_ids"] = set(
                SavedProperty.objects.filter(user=user).values_list("property_id", flat=True)
            )
        return ctx

    def get_object(self):
        lookup = str(self.kwargs.get("pk", ""))
        qs = self.get_queryset()
        if lookup.isdigit():
            return get_object_or_404(qs, pk=int(lookup))
        return get_object_or_404(qs, slug=lookup)

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        Property.objects.filter(pk=instance.pk).update(views_count=F("views_count") + 1)
        instance.refresh_from_db(fields=["views_count"])

        if request.user.is_authenticated:
            RecentlyViewedProperty.objects.update_or_create(
                user=request.user,
                property=instance,
                defaults={},
            )

        serializer = self.get_serializer(instance)
        data = serializer.data

        similar_qs = (
            self.get_queryset()
            .filter(
                Q(location_id=instance.location_id) | Q(category_id=instance.category_id),
                status__in=["available", "reserved"],
            )
            .exclude(pk=instance.pk)
            .distinct()[:3]
        )
        data["similar_properties"] = PropertyListSerializer(
            similar_qs, many=True, context=self.get_serializer_context()
        ).data
        return Response(data)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        prop = serializer.save()

        uploaded_images = request.FILES.getlist("uploaded_images")
        for idx, file_obj in enumerate(uploaded_images):
            img_serializer = PropertyImageSerializer(
                data={
                    "image": file_obj,
                    "alt_text": f"{prop.title} architectural view {idx + 1}",
                    "is_primary": idx == 0,
                    "display_order": idx,
                }
            )
            img_serializer.is_valid(raise_exception=True)
            img_serializer.save(property=prop)

        detail_data = PropertyDetailSerializer(prop, context=self.get_serializer_context()).data
        return Response(detail_data, status=status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", False)
        instance = self.get_object()
        self.check_object_permissions(request, instance)
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        prop = serializer.save()
        detail_data = PropertyDetailSerializer(prop, context=self.get_serializer_context()).data
        return Response(detail_data)

    @action(
        detail=True,
        methods=["get", "post"],
        url_path="images",
        parser_classes=[MultiPartParser, FormParser, JSONParser],
    )
    def images(self, request, pk=None):
        prop = self.get_object()
        if request.method == "GET":
            imgs = prop.images.order_by("-is_primary", "display_order", "id")
            return Response(PropertyImageSerializer(imgs, many=True, context={"request": request}).data)

        self.check_object_permissions(request, prop)
        files = request.FILES.getlist("images") or request.FILES.getlist("image")
        if not files and "image" in request.data:
            files = [request.data["image"]]
        if not files:
            return Response(
                {"error": True, "message": "Please select at least one image file to upload."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        existing_count = prop.images.count()
        has_primary = prop.images.filter(is_primary=True).exists()
        created_images = []
        for offset, file_obj in enumerate(files):
            is_primary = (
                str(request.data.get("is_primary", "")).lower() in ("true", "1")
                if len(files) == 1
                else (not has_primary and offset == 0)
            )
            payload = {
                "image": file_obj,
                "alt_text": request.data.get("alt_text") or f"{prop.title} view {existing_count + offset + 1}",
                "caption": request.data.get("caption", ""),
                "is_primary": is_primary,
                "display_order": int(request.data.get("display_order", existing_count + offset)),
            }
            img_serializer = PropertyImageSerializer(data=payload, context={"request": request})
            img_serializer.is_valid(raise_exception=True)
            img = img_serializer.save(property=prop)
            created_images.append(img)

        return Response(
            PropertyImageSerializer(created_images, many=True, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )

    @action(
        detail=True,
        methods=["patch", "delete"],
        url_path=r"images/(?P<image_id>\d+)",
    )
    def image_detail(self, request, pk=None, image_id=None):
        prop = self.get_object()
        self.check_object_permissions(request, prop)
        img = get_object_or_404(PropertyImage, pk=image_id, property=prop)

        if request.method == "DELETE":
            was_primary = img.is_primary
            img.delete()
            if was_primary:
                next_img = prop.images.order_by("display_order", "id").first()
                if next_img:
                    next_img.is_primary = True
                    next_img.save(update_fields=["is_primary"])
            return Response(status=status.HTTP_204_NO_CONTENT)

        serializer = PropertyImageSerializer(
            img, data=request.data, partial=True, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class SavedPropertyListCreateView(generics.ListCreateAPIView):
    """GET / POST /api/saved-properties/"""

    serializer_class = SavedPropertySerializer
    permission_classes = (permissions.IsAuthenticated,)
    pagination_class = None

    def get_queryset(self):
        return (
            SavedProperty.objects.filter(user=self.request.user)
            .select_related("property", "property__location", "property__category", "property__agent")
            .prefetch_related("property__images")
            .order_by("-created_at")
        )

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        ctx["saved_property_ids"] = set(
            SavedProperty.objects.filter(user=self.request.user).values_list("property_id", flat=True)
        )
        return ctx

    def create(self, request, *args, **kwargs):
        property_id = request.data.get("property") or request.data.get("property_id")
        if not property_id:
            return Response(
                {"error": True, "message": "Property identifier is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        prop = get_object_or_404(Property, pk=property_id)
        notes = str(request.data.get("notes", "")).strip()[:240]
        saved, created = SavedProperty.objects.get_or_create(
            user=request.user,
            property=prop,
            defaults={"notes": notes},
        )
        if not created and notes:
            saved.notes = notes
            saved.save(update_fields=["notes"])
        serializer = self.get_serializer(saved)
        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )


class SavedPropertyDeleteView(APIView):
    """DELETE /api/saved-properties/<id>/ — accepts either SavedProperty id or Property id."""

    permission_classes = (permissions.IsAuthenticated,)

    def delete(self, request, pk):
        saved = SavedProperty.objects.filter(user=request.user, pk=pk).first()
        if not saved:
            saved = SavedProperty.objects.filter(user=request.user, property_id=pk).first()
        if not saved:
            return Response(
                {"error": True, "message": "Saved listing not found."},
                status=status.HTTP_404_NOT_FOUND,
            )
        saved.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class RecentlyViewedListView(generics.ListCreateAPIView):
    """GET / POST /api/recently-viewed/"""

    serializer_class = RecentlyViewedSerializer
    permission_classes = (permissions.IsAuthenticated,)
    pagination_class = None

    def get_queryset(self):
        return (
            RecentlyViewedProperty.objects.filter(user=self.request.user)
            .select_related("property", "property__location", "property__category", "property__agent")
            .prefetch_related("property__images")
            .order_by("-viewed_at")[:24]
        )

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        ctx["saved_property_ids"] = set(
            SavedProperty.objects.filter(user=self.request.user).values_list("property_id", flat=True)
        )
        return ctx

    def create(self, request, *args, **kwargs):
        property_id = request.data.get("property") or request.data.get("property_id")
        prop = get_object_or_404(Property, pk=property_id)
        item, _ = RecentlyViewedProperty.objects.update_or_create(
            user=request.user,
            property=prop,
            defaults={},
        )
        return Response(self.get_serializer(item).data, status=status.HTTP_201_CREATED)


class RecentlyViewedDeleteView(APIView):
    """DELETE /api/recently-viewed/<id>/"""

    permission_classes = (permissions.IsAuthenticated,)

    def delete(self, request, pk):
        item = RecentlyViewedProperty.objects.filter(user=request.user, pk=pk).first()
        if not item:
            item = RecentlyViewedProperty.objects.filter(user=request.user, property_id=pk).first()
        if not item:
            return Response(status=status.HTTP_404_NOT_FOUND)
        item.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
