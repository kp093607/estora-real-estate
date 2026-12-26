"""Serializers for public submission, customer tracking, and admin/agent triage."""
from rest_framework import serializers
from .models import PropertyEnquiry


class PropertyEnquirySerializer(serializers.ModelSerializer):
    """Serializer for reading and creating enquiries."""

    property_title = serializers.CharField(source="property.title", read_only=True, default=None)
    property_slug = serializers.CharField(source="property.slug", read_only=True, default=None)
    property_location = serializers.CharField(
        source="property.location.name", read_only=True, default=None
    )
    assigned_agent_name = serializers.CharField(
        source="assigned_agent.full_name", read_only=True, default=None
    )

    class Meta:
        model = PropertyEnquiry
        fields = (
            "id",
            "user",
            "property",
            "property_title",
            "property_slug",
            "property_location",
            "assigned_agent",
            "assigned_agent_name",
            "full_name",
            "email",
            "phone",
            "enquiry_type",
            "preferred_visit_date",
            "message",
            "status",
            "internal_notes",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "user",
            "status",
            "internal_notes",
            "created_at",
            "updated_at",
        )

    def to_representation(self, instance):
        data = super().to_representation(instance)
        request = self.context.get("request")
        user = getattr(request, "user", None)
        is_staff_or_agent = bool(
            user
            and user.is_authenticated
            and (getattr(user, "role", None) in ("admin", "agent") or user.is_staff)
        )
        if not is_staff_or_agent:
            data.pop("internal_notes", None)
        return data

    def validate_message(self, value):
        cleaned = (value or "").strip()
        if len(cleaned) < 5:
            raise serializers.ValidationError("Please provide at least a brief message (5+ characters).")
        return cleaned

    def create(self, validated_data):
        request = self.context.get("request")
        user = getattr(request, "user", None)
        if user and user.is_authenticated:
            validated_data["user"] = user
        if not validated_data.get("assigned_agent") and validated_data.get("property"):
            prop = validated_data["property"]
            if prop.agent:
                validated_data["assigned_agent"] = prop.agent
        return super().create(validated_data)


class EnquiryAdminUpdateSerializer(serializers.ModelSerializer):
    """Allows admins (and assigned agents for status/notes) to manage enquiries."""

    class Meta:
        model = PropertyEnquiry
        fields = ("status", "assigned_agent", "internal_notes")
