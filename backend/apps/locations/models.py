"""Location model supporting Indian primary markets and international expansion."""
from django.db import models
from django.utils.text import slugify
from common.validators import validate_image_file


class Location(models.Model):
    """Curated city or residential market supported by ESTORA."""

    name = models.CharField(max_length=120, unique=True)
    slug = models.SlugField(max_length=140, unique=True, db_index=True)
    state = models.CharField(max_length=120, blank=True)
    country = models.CharField(max_length=120, default="India", db_index=True)
    tagline = models.CharField(max_length=220, blank=True)
    description = models.TextField(blank=True)
    architectural_character = models.TextField(blank=True)
    cover_image = models.ImageField(
        upload_to="locations/",
        blank=True,
        null=True,
        validators=[validate_image_file],
    )
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    is_featured = models.BooleanField(default=True, db_index=True)
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["display_order", "name"]
        indexes = [
            models.Index(fields=["is_featured", "display_order"]),
        ]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.name}, {self.country}"
