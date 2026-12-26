"""Serializers for Properties, Categories, Amenities, Images, Saved, and Recently Viewed."""
import json
from django.db import transaction
from rest_framework import serializers

from apps.agents.serializers import AgentProfileSerializer
from apps.locations.serializers import LocationSerializer
from .models import (
    Amenity,
    Property,
    PropertyAmenity,
    PropertyCategory,
    PropertyImage,
    RecentlyViewedProperty,
    SavedProperty,
)


class PropertyCategorySerializer(serializers.ModelSerializer):
    """Serializer for PropertyCategory collections."""

    cover_image_url = serializers.SerializerMethodField()
    properties_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = PropertyCategory
        fields = (
            "id",
            "name",
            "slug",
            "tagline",
            "description",
            "cover_image",
            "cover_image_url",
            "display_order",
            "properties_count",
        )
        extra_kwargs = {
            "slug": {"required": False, "allow_blank": True},
            "cover_image": {"write_only": True, "required": False, "allow_null": True},
        }

    def get_cover_image_url(self, obj):
        if not obj.cover_image:
            return None
        request = self.context.get("request")
        url = obj.cover_image.url
        return request.build_absolute_uri(url) if request else url


class AmenitySerializer(serializers.ModelSerializer):
    """Serializer for master Amenity items."""

    class Meta:
        model = Amenity
        fields = ("id", "name", "slug", "icon_name", "category")
        extra_kwargs = {"slug": {"required": False, "allow_blank": True}}


class PropertyImageSerializer(serializers.ModelSerializer):
    """Serializer for PropertyImage gallery items."""

    image_url = serializers.SerializerMethodField()

    class Meta:
        model = PropertyImage
        fields = (
            "id",
            "property",
            "image",
            "image_url",
            "alt_text",
            "caption",
            "is_primary",
            "display_order",
            "created_at",
        )
        read_only_fields = ("id", "created_at")
        extra_kwargs = {
            "property": {"required": False},
        }

    def get_image_url(self, obj):
        if not obj.image:
            return None
        request = self.context.get("request")
        url = obj.image.url
        return request.build_absolute_uri(url) if request else url


class PropertyListSerializer(serializers.ModelSerializer):
    """Lean serializer for property discovery grids, lists, and homepage showcases."""

    location_detail = LocationSerializer(source="location", read_only=True)
    category_detail = PropertyCategorySerializer(source="category", read_only=True)
    primary_image_url = serializers.SerializerMethodField()
    secondary_image_url = serializers.SerializerMethodField()
    images = PropertyImageSerializer(many=True, read_only=True)
    agent_summary = serializers.SerializerMethodField()
    is_saved = serializers.SerializerMethodField()

    class Meta:
        model = Property
        fields = (
            "id",
            "title",
            "slug",
            "subtitle",
            "listing_type",
            "status",
            "category",
            "category_detail",
            "location",
            "location_detail",
            "neighborhood",
            "address_line",
            "price",
            "price_unit",
            "bedrooms",
            "bathrooms",
            "area_sqft",
            "plot_area_sqft",
            "built_year",
            "facing",
            "furnishing",
            "is_featured",
            "is_demo_listing",
            "is_verified",
            "views_count",
            "primary_image_url",
            "secondary_image_url",
            "images",
            "agent",
            "agent_summary",
            "is_saved",
            "created_at",
            "updated_at",
        )

    def _ordered_images(self, obj):
        return list(obj.images.all())

    def get_primary_image_url(self, obj):
        imgs = self._ordered_images(obj)
        if not imgs:
            return None
        primary = next((img for img in imgs if img.is_primary), imgs[0])
        request = self.context.get("request")
        url = primary.image.url
        return request.build_absolute_uri(url) if request else url

    def get_secondary_image_url(self, obj):
        imgs = self._ordered_images(obj)
        if len(imgs) < 2:
            return self.get_primary_image_url(obj)
        primary = next((img for img in imgs if img.is_primary), imgs[0])
        secondary = next((img for img in imgs if img.id != primary.id), imgs[0])
        request = self.context.get("request")
        url = secondary.image.url
        return request.build_absolute_uri(url) if request else url

    def get_agent_summary(self, obj):
        if not obj.agent:
            return None
        request = self.context.get("request")
        img_url = None
        if obj.agent.profile_image:
            img_url = obj.agent.profile_image.url
            if request:
                img_url = request.build_absolute_uri(img_url)
        return {
            "id": obj.agent.id,
            "full_name": obj.agent.full_name,
            "title": obj.agent.title,
            "office_city": obj.agent.office_city,
            "phone": obj.agent.phone,
            "email": obj.agent.email,
            "profile_image_url": img_url,
        }

    def get_is_saved(self, obj):
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            return False
        saved_ids = self.context.get("saved_property_ids")
        if saved_ids is not None:
            return obj.id in saved_ids
        return SavedProperty.objects.filter(user=request.user, property=obj).exists()


class PropertyDetailSerializer(PropertyListSerializer):
    """Full architectural property detail serializer including description, amenities, floor plans, and similar listings."""

    amenities_detail = serializers.SerializerMethodField()
    agent_detail = AgentProfileSerializer(source="agent", read_only=True)
    floor_plan_image_url = serializers.SerializerMethodField()

    class Meta(PropertyListSerializer.Meta):
        fields = PropertyListSerializer.Meta.fields + (
            "description",
            "architectural_notes",
            "floor_number",
            "total_floors",
            "amenities_detail",
            "agent_detail",
            "floor_plan_image_url",
            "floor_plan_notes",
            "latitude",
            "longitude",
        )

    def get_amenities_detail(self, obj):
        links = PropertyAmenity.objects.filter(property=obj).select_related("amenity")
        return [
            {
                "id": link.amenity.id,
                "name": link.amenity.name,
                "slug": link.amenity.slug,
                "icon_name": link.amenity.icon_name,
                "category": link.amenity.category,
                "detail": link.detail,
            }
            for link in links
        ]

    def get_floor_plan_image_url(self, obj):
        if not obj.floor_plan_image:
            return None
        request = self.context.get("request")
        url = obj.floor_plan_image.url
        return request.build_absolute_uri(url) if request else url


class PropertyWriteSerializer(serializers.ModelSerializer):
    """Create and update serializer supporting amenity IDs and initial gallery uploads."""

    amenity_ids = serializers.ListField(
        child=serializers.IntegerField(),
        required=False,
        write_only=True,
    )

    class Meta:
        model = Property
        fields = (
            "id",
            "title",
            "slug",
            "subtitle",
            "description",
            "architectural_notes",
            "listing_type",
            "status",
            "category",
            "location",
            "address_line",
            "neighborhood",
            "price",
            "price_unit",
            "bedrooms",
            "bathrooms",
            "area_sqft",
            "plot_area_sqft",
            "built_year",
            "floor_number",
            "total_floors",
            "facing",
            "furnishing",
            "agent",
            "amenity_ids",
            "floor_plan_image",
            "floor_plan_notes",
            "latitude",
            "longitude",
            "is_featured",
            "is_demo_listing",
            "is_verified",
        )
        extra_kwargs = {
            "slug": {"required": False, "allow_blank": True},
        }

    def validate_amenity_ids(self, value):
        # Accept JSON-encoded string inside multipart form payloads gracefully
        if isinstance(value, str):
            try:
                value = json.loads(value)
            except ValueError:
                pass
        return value

    def _sync_amenities(self, prop, amenity_ids):
        if amenity_ids is None:
            return
        PropertyAmenity.objects.filter(property=prop).delete()
        amenities = Amenity.objects.filter(id__in=amenity_ids)
        for am in amenities:
            PropertyAmenity.objects.get_or_create(property=prop, amenity=am)

    @transaction.atomic
    def create(self, validated_data):
        amenity_ids = validated_data.pop("amenity_ids", None)
        prop = Property.objects.create(**validated_data)
        self._sync_amenities(prop, amenity_ids)
        return prop

    @transaction.atomic
    def update(self, instance, validated_data):
        amenity_ids = validated_data.pop("amenity_ids", None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        self._sync_amenities(instance, amenity_ids)
        return instance


class SavedPropertySerializer(serializers.ModelSerializer):
    """Serializer for customer saved listings."""

    property_detail = PropertyListSerializer(source="property", read_only=True)

    class Meta:
        model = SavedProperty
        fields = ("id", "property", "property_detail", "notes", "created_at")
        read_only_fields = ("id", "created_at")


class RecentlyViewedSerializer(serializers.ModelSerializer):
    """Serializer for customer recently viewed listings."""

    property_detail = PropertyListSerializer(source="property", read_only=True)

    class Meta:
        model = RecentlyViewedProperty
        fields = ("id", "property", "property_detail", "viewed_at")
        read_only_fields = ("id", "viewed_at")
