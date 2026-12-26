"""Serializers for user registration, authentication, profile, and admin customer views."""
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken

from .models import User, UserProfile


class UserProfileSerializer(serializers.ModelSerializer):
    """Serializer for customer/user preferences and avatar."""

    avatar_url = serializers.SerializerMethodField()

    class Meta:
        model = UserProfile
        fields = (
            "avatar",
            "avatar_url",
            "city",
            "preferred_currency",
            "preferred_listing_type",
            "preferred_min_budget",
            "preferred_max_budget",
            "preferred_bedrooms",
            "bio",
            "updated_at",
        )
        extra_kwargs = {
            "avatar": {"write_only": True, "required": False},
        }

    def get_avatar_url(self, obj):
        if not obj.avatar:
            return None
        request = self.context.get("request")
        url = obj.avatar.url
        return request.build_absolute_uri(url) if request else url


class UserSerializer(serializers.ModelSerializer):
    """Read serializer exposing safe user attributes and nested profile."""

    profile = UserProfileSerializer(read_only=True)
    full_name = serializers.ReadOnlyField()

    class Meta:
        model = User
        fields = (
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "full_name",
            "phone",
            "role",
            "is_active",
            "created_at",
            "profile",
        )
        read_only_fields = ("id", "role", "is_active", "created_at")


class RegisterSerializer(serializers.ModelSerializer):
    """Public registration serializer. Forces customer role regardless of input."""

    password = serializers.CharField(
        write_only=True,
        required=True,
        validators=[validate_password],
        style={"input_type": "password"},
    )
    password_confirm = serializers.CharField(
        write_only=True,
        required=True,
        style={"input_type": "password"},
    )
    city = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = (
            "username",
            "email",
            "first_name",
            "last_name",
            "phone",
            "password",
            "password_confirm",
            "city",
        )

    def validate_email(self, value):
        normalized = value.strip().lower()
        if User.objects.filter(email__iexact=normalized).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return normalized

    def validate_username(self, value):
        normalized = value.strip()
        if User.objects.filter(username__iexact=normalized).exists():
            raise serializers.ValidationError("This username is already taken.")
        return normalized

    def validate(self, attrs):
        if attrs["password"] != attrs["password_confirm"]:
            raise serializers.ValidationError({"password_confirm": "Passwords do not match."})
        return attrs

    def create(self, validated_data):
        city = validated_data.pop("city", "")
        validated_data.pop("password_confirm")
        password = validated_data.pop("password")

        user = User(
            username=validated_data["username"],
            email=validated_data["email"],
            first_name=validated_data.get("first_name", "").strip(),
            last_name=validated_data.get("last_name", "").strip(),
            phone=validated_data.get("phone", "").strip(),
            role=User.Role.CUSTOMER,
        )
        user.set_password(password)
        user.save()

        if city:
            user.profile.city = city.strip()
            user.profile.save(update_fields=["city"])
        return user


class LoginSerializer(serializers.Serializer):
    """Authenticate using either email or username alongside password."""

    identifier = serializers.CharField(required=False, allow_blank=True)
    username = serializers.CharField(required=False, allow_blank=True)
    email = serializers.EmailField(required=False, allow_blank=True)
    password = serializers.CharField(write_only=True, style={"input_type": "password"})

    def validate(self, attrs):
        identifier = (
            attrs.get("identifier")
            or attrs.get("email")
            or attrs.get("username")
            or ""
        ).strip()
        password = attrs.get("password", "")

        if not identifier or not password:
            raise serializers.ValidationError("Provide your email or username and password.")

        user = User.objects.filter(email__iexact=identifier).first()
        auth_username = user.username if user else identifier
        authenticated = authenticate(username=auth_username, password=password)

        if not authenticated:
            raise serializers.ValidationError("Invalid credentials. Please check your details and try again.")
        if not authenticated.is_active:
            raise serializers.ValidationError("This account is currently inactive.")

        refresh = RefreshToken.for_user(authenticated)
        return {
            "user": authenticated,
            "access": str(refresh.access_token),
            "refresh": str(refresh),
        }


class ProfileUpdateSerializer(serializers.Serializer):
    """Allows authenticated users to update their own profile and preferences."""

    first_name = serializers.CharField(max_length=150, required=False, allow_blank=True)
    last_name = serializers.CharField(max_length=150, required=False, allow_blank=True)
    phone = serializers.CharField(max_length=25, required=False, allow_blank=True)
    city = serializers.CharField(max_length=120, required=False, allow_blank=True)
    preferred_currency = serializers.CharField(max_length=10, required=False)
    preferred_listing_type = serializers.ChoiceField(
        choices=[("any", "Any"), ("sale", "Buy"), ("rent", "Rent")],
        required=False,
    )
    preferred_min_budget = serializers.DecimalField(
        max_digits=15, decimal_places=2, required=False, allow_null=True
    )
    preferred_max_budget = serializers.DecimalField(
        max_digits=15, decimal_places=2, required=False, allow_null=True
    )
    preferred_bedrooms = serializers.IntegerField(min_value=0, max_value=20, required=False, allow_null=True)
    bio = serializers.CharField(required=False, allow_blank=True)
    avatar = serializers.ImageField(required=False, allow_null=True)

    def update(self, instance, validated_data):
        user_fields = []
        for field in ("first_name", "last_name", "phone"):
            if field in validated_data:
                setattr(instance, field, validated_data[field].strip())
                user_fields.append(field)
        if user_fields:
            instance.save(update_fields=user_fields + ["updated_at"])

        profile = instance.profile
        profile_fields = []
        for field in (
            "city",
            "preferred_currency",
            "preferred_listing_type",
            "preferred_min_budget",
            "preferred_max_budget",
            "preferred_bedrooms",
            "bio",
            "avatar",
        ):
            if field in validated_data:
                setattr(profile, field, validated_data[field])
                profile_fields.append(field)
        if profile_fields:
            profile.full_clean()
            profile.save(update_fields=profile_fields + ["updated_at"])

        return instance


class ChangePasswordSerializer(serializers.Serializer):
    """Validate current password and update to a new password."""

    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, validators=[validate_password])
    confirm_password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        user = self.context["request"].user
        if not user.check_password(attrs["current_password"]):
            raise serializers.ValidationError({"current_password": "Current password is incorrect."})
        if attrs["new_password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({"confirm_password": "New passwords do not match."})
        return attrs
