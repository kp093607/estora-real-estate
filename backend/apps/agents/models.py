"""AgentProfile model for ESTORA architectural property advisors."""
from django.conf import settings
from django.db import models
from common.validators import validate_image_file


class AgentProfile(models.Model):
    """Profile for a licensed ESTORA property advisor/agent."""

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="agent_profile",
    )
    license_number = models.CharField(max_length=60, unique=True)
    title = models.CharField(max_length=120, default="Senior Property Advisor")
    experience_years = models.PositiveSmallIntegerField(default=5)
    specialization = models.CharField(max_length=180, default="Architectural Villas & Residences")
    bio = models.TextField(blank=True)
    office_city = models.CharField(max_length=120, default="Chennai")
    languages = models.CharField(max_length=180, default="English, Tamil, Hindi")
    profile_image = models.ImageField(
        upload_to="agents/",
        blank=True,
        null=True,
        validators=[validate_image_file],
    )
    is_featured = models.BooleanField(default=True, db_index=True)
    is_active = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-is_featured", "-experience_years", "id"]
        indexes = [
            models.Index(fields=["is_active", "is_featured"]),
        ]

    @property
    def full_name(self):
        return self.user.full_name

    @property
    def email(self):
        return self.user.email

    @property
    def phone(self):
        return self.user.phone

    def __str__(self):
        return f"{self.full_name} ({self.office_city})"
