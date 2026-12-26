"""Serializers for public agent showcase and admin agent management."""
import secrets
from django.db import transaction
from rest_framework import serializers

from apps.accounts.models import User
from .models import AgentProfile


class AgentProfileSerializer(serializers.ModelSerializer):
    """Read and admin-write serializer for AgentProfile + associated User."""

    full_name = serializers.ReadOnlyField()
    email = serializers.EmailField(source="user.email", required=False)
    phone = serializers.CharField(source="user.phone", required=False, allow_blank=True)
    first_name = serializers.CharField(source="user.first_name", required=False, allow_blank=True)
    last_name = serializers.CharField(source="user.last_name", required=False, allow_blank=True)
    username = serializers.CharField(source="user.username", required=False)
    password = serializers.CharField(write_only=True, required=False, allow_blank=True)
    profile_image_url = serializers.SerializerMethodField()
    properties_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = AgentProfile
        fields = (
            "id",
            "user_id",
            "username",
            "first_name",
            "last_name",
            "full_name",
            "email",
            "phone",
            "password",
            "license_number",
            "title",
            "experience_years",
            "specialization",
            "bio",
            "office_city",
            "languages",
            "profile_image",
            "profile_image_url",
            "is_featured",
            "is_active",
            "properties_count",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "user_id", "created_at", "updated_at")
        extra_kwargs = {
            "profile_image": {"write_only": True, "required": False, "allow_null": True},
        }

    def get_profile_image_url(self, obj):
        if not obj.profile_image:
            return None
        request = self.context.get("request")
        url = obj.profile_image.url
        return request.build_absolute_uri(url) if request else url

    @transaction.atomic
    def create(self, validated_data):
        user_data = validated_data.pop("user", {})
        password = validated_data.pop("password", "") or secrets.token_urlsafe(14)

        email = (user_data.get("email") or "").strip().lower()
        if not email:
            raise serializers.ValidationError({"email": "Agent email is required."})
        if User.objects.filter(email__iexact=email).exists():
            raise serializers.ValidationError({"email": "A user with this email already exists."})

        first_name = user_data.get("first_name", "").strip()
        last_name = user_data.get("last_name", "").strip()
        base_username = (user_data.get("username") or email.split("@")[0]).strip()
        username = base_username
        counter = 1
        while User.objects.filter(username__iexact=username).exists():
            username = f"{base_username}{counter}"
            counter += 1

        user = User(
            username=username,
            email=email,
            first_name=first_name,
            last_name=last_name,
            phone=user_data.get("phone", "").strip(),
            role=User.Role.AGENT,
        )
        user.set_password(password)
        user.save()

        return AgentProfile.objects.create(user=user, **validated_data)

    @transaction.atomic
    def update(self, instance, validated_data):
        user_data = validated_data.pop("user", {})
        password = validated_data.pop("password", "")

        user = instance.user
        user_changed = False
        for field in ("first_name", "last_name", "phone", "email"):
            if field in user_data:
                val = user_data[field].strip()
                if field == "email":
                    val = val.lower()
                    if User.objects.filter(email__iexact=val).exclude(pk=user.pk).exists():
                        raise serializers.ValidationError({"email": "Email already in use."})
                setattr(user, field, val)
                user_changed = True
        if password:
            user.set_password(password)
            user_changed = True
        if user_changed:
            user.save()

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance
