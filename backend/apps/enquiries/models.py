"""PropertyEnquiry model for private viewings, contact requests, and agent inquiries."""
from django.conf import settings
from django.db import models

from apps.agents.models import AgentProfile
from apps.properties.models import Property


class PropertyEnquiry(models.Model):
    """Stores customer and visitor property or architectural advisory enquiries."""

    class EnquiryType(models.TextChoices):
        VIEWING = "viewing", "Private Viewing"
        PRICING = "pricing", "Pricing & Floor Plans"
        AGENT_CONTACT = "agent_contact", "Agent Consultation"
        GENERAL = "general", "General Enquiry"
        NEWSLETTER = "newsletter", "Editorial Dispatch"

    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        IN_REVIEW = "in_review", "In Review"
        CONTACTED = "contacted", "Contacted"
        SCHEDULED = "scheduled", "Viewing Scheduled"
        CLOSED = "closed", "Closed"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="enquiries",
    )
    property = models.ForeignKey(
        Property,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="enquiries",
    )
    assigned_agent = models.ForeignKey(
        AgentProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="enquiries",
    )
    full_name = models.CharField(max_length=150)
    email = models.EmailField()
    phone = models.CharField(max_length=30, blank=True)
    enquiry_type = models.CharField(
        max_length=24,
        choices=EnquiryType.choices,
        default=EnquiryType.VIEWING,
        db_index=True,
    )
    preferred_visit_date = models.DateField(null=True, blank=True)
    message = models.TextField()
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
    )
    internal_notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = "Property enquiries"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["status", "created_at"]),
            models.Index(fields=["assigned_agent", "status"]),
        ]

    def __str__(self):
        target = self.property.title if self.property else self.get_enquiry_type_display()
        return f"Enquiry({self.full_name} -> {target})"
