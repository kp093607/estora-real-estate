"""User and UserProfile models with role-based access control."""
from django.contrib.auth.models import AbstractUser
from django.db import models
from common.validators import validate_image_file


class User(AbstractUser):
    """Custom ESTORA user supporting customer, agent, and admin roles."""

    class Role(models.TextChoices):
        CUSTOMER = "customer", "Customer"
        AGENT = "agent", "Agent"
        ADMIN = "admin", "Admin"

    email = models.EmailField(unique=True, db_index=True)
    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.CUSTOMER,
        db_index=True,
    )
    phone = models.CharField(max_length=25, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    REQUIRED_FIELDS = ["email"]

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["role", "is_active"]),
        ]

    def save(self, *args, **kwargs):
        if self.is_superuser and self.role != self.Role.ADMIN:
            self.role = self.Role.ADMIN
        super().save(*args, **kwargs)

    @property
    def full_name(self):
        name = f"{self.first_name} {self.last_name}".strip()
        return name or self.username


class UserProfile(models.Model):
    """Extended customer/user preferences and avatar."""

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="profile",
    )
    avatar = models.ImageField(
        upload_to="avatars/",
        blank=True,
        null=True,
        validators=[validate_image_file],
    )
    city = models.CharField(max_length=120, blank=True)
    preferred_currency = models.CharField(max_length=10, default="INR")
    preferred_listing_type = models.CharField(
        max_length=12,
        choices=[("any", "Any"), ("sale", "Buy"), ("rent", "Rent")],
        default="any",
    )
    preferred_min_budget = models.DecimalField(
        max_digits=15, decimal_places=2, null=True, blank=True
    )
    preferred_max_budget = models.DecimalField(
        max_digits=15, decimal_places=2, null=True, blank=True
    )
    preferred_bedrooms = models.PositiveSmallIntegerField(null=True, blank=True)
    bio = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Profile({self.user.username})"
