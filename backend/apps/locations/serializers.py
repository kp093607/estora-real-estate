"""Serializers for Location records."""
from django.utils.text import slugify
from rest_framework import serializers

from .models import Location


class LocationSerializer(serializers.ModelSerializer):
    """Full serializer for Location with computed active property count and absolute image URL."""

    cover_image_url = serializers.SerializerMethodField()
    properties_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Location
        fields = (
            "id",
            "name",
            "slug",
            "state",
            "country",
            "tagline",
            "description",
            "architectural_character",
            "cover_image",
            "cover_image_url",
            "latitude",
            "longitude",
            "is_featured",
            "display_order",
            "properties_count",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")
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

    def validate(self, attrs):
        if not attrs.get("slug") and attrs.get("name") and not self.instance:
            attrs["slug"] = slugify(attrs["name"])
        return attrs
