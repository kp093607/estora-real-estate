"""Normalized real estate property, category, amenity, image, saved, and recently-viewed models."""
from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models
from django.utils.text import slugify

from apps.agents.models import AgentProfile
from apps.locations.models import Location
from common.validators import validate_image_file


class PropertyCategory(models.Model):
    """Architectural property collection/category (e.g., Luxury Villas, Penthouses)."""

    name = models.CharField(max_length=120, unique=True)
    slug = models.SlugField(max_length=140, unique=True, db_index=True)
    tagline = models.CharField(max_length=200, blank=True)
    description = models.TextField(blank=True)
    cover_image = models.ImageField(
        upload_to="categories/",
        blank=True,
        null=True,
        validators=[validate_image_file],
    )
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = "Property categories"
        ordering = ["display_order", "name"]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class Amenity(models.Model):
    """Master catalog of property amenities."""

    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=120, unique=True, db_index=True)
    icon_name = models.CharField(max_length=60, default="Sparkles")
    category = models.CharField(max_length=60, default="Residence")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = "Amenities"
        ordering = ["category", "name"]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class Property(models.Model):
    """Core real estate residence or architectural estate listing."""

    class ListingType(models.TextChoices):
        SALE = "sale", "For Sale"
        RENT = "rent", "For Rent"

    class Status(models.TextChoices):
        AVAILABLE = "available", "Available"
        RESERVED = "reserved", "Reserved"
        SOLD = "sold", "Sold"
        RENTED = "rented", "Rented"
        OFF_MARKET = "off_market", "Off Market"

    class Furnishing(models.TextChoices):
        UNFURNISHED = "unfurnished", "Unfurnished"
        SEMI_FURNISHED = "semi_furnished", "Semi-Furnished"
        FULLY_FURNISHED = "fully_furnished", "Fully Furnished"

    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, db_index=True)
    subtitle = models.CharField(max_length=240, blank=True)
    description = models.TextField()
    architectural_notes = models.TextField(blank=True)

    listing_type = models.CharField(
        max_length=12,
        choices=ListingType.choices,
        default=ListingType.SALE,
        db_index=True,
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.AVAILABLE,
        db_index=True,
    )
    category = models.ForeignKey(
        PropertyCategory,
        on_delete=models.PROTECT,
        related_name="properties",
    )
    location = models.ForeignKey(
        Location,
        on_delete=models.PROTECT,
        related_name="properties",
    )
    address_line = models.CharField(max_length=240, blank=True)
    neighborhood = models.CharField(max_length=120, blank=True)

    price = models.DecimalField(
        max_digits=15,
        decimal_places=2,
        validators=[MinValueValidator(0)],
        db_index=True,
    )
    price_unit = models.CharField(
        max_length=20,
        choices=[("total", "Total Price"), ("per_month", "Per Month")],
        default="total",
    )

    bedrooms = models.PositiveSmallIntegerField(default=3, db_index=True)
    bathrooms = models.PositiveSmallIntegerField(default=3, db_index=True)
    area_sqft = models.PositiveIntegerField(validators=[MinValueValidator(100)], db_index=True)
    plot_area_sqft = models.PositiveIntegerField(null=True, blank=True)
    built_year = models.PositiveSmallIntegerField(null=True, blank=True)
    floor_number = models.SmallIntegerField(null=True, blank=True)
    total_floors = models.PositiveSmallIntegerField(null=True, blank=True)
    facing = models.CharField(max_length=40, blank=True)
    furnishing = models.CharField(
        max_length=20,
        choices=Furnishing.choices,
        default=Furnishing.SEMI_FURNISHED,
    )

    agent = models.ForeignKey(
        AgentProfile,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="assigned_properties",
    )
    amenities = models.ManyToManyField(
        Amenity,
        through="PropertyAmenity",
        related_name="properties",
        blank=True,
    )

    floor_plan_image = models.ImageField(
        upload_to="floor_plans/",
        blank=True,
        null=True,
        validators=[validate_image_file],
    )
    floor_plan_notes = models.TextField(blank=True)
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)

    is_featured = models.BooleanField(default=False, db_index=True)
    is_demo_listing = models.BooleanField(default=True)
    is_verified = models.BooleanField(default=False)
    views_count = models.PositiveIntegerField(default=0)

    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = "Properties"
        ordering = ["-is_featured", "-created_at"]
        indexes = [
            models.Index(fields=["listing_type", "status", "price"]),
            models.Index(fields=["location", "category"]),
            models.Index(fields=["bedrooms", "bathrooms", "area_sqft"]),
        ]

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.title) or "residence"
            candidate = base
            counter = 1
            while Property.objects.filter(slug=candidate).exclude(pk=self.pk).exists():
                candidate = f"{base}-{counter}"
                counter += 1
            self.slug = candidate
        if self.listing_type == self.ListingType.RENT and self.price_unit != "per_month":
            self.price_unit = "per_month"
        elif self.listing_type == self.ListingType.SALE and self.price_unit != "total":
            self.price_unit = "total"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.title} — {self.location.name}"


class PropertyImage(models.Model):
    """Multiple ordered gallery images belonging to a Property."""

    property = models.ForeignKey(
        Property,
        on_delete=models.CASCADE,
        related_name="images",
    )
    image = models.ImageField(
        upload_to="properties/",
        validators=[validate_image_file],
    )
    alt_text = models.CharField(max_length=220, blank=True)
    caption = models.CharField(max_length=240, blank=True)
    is_primary = models.BooleanField(default=False)
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-is_primary", "display_order", "id"]
        indexes = [
            models.Index(fields=["property", "display_order"]),
        ]

    def save(self, *args, **kwargs):
        if self.is_primary and self.property_id:
            PropertyImage.objects.filter(property_id=self.property_id, is_primary=True).exclude(
                pk=self.pk
            ).update(is_primary=False)
        super().save(*args, **kwargs)

    def __str__(self):
        return f"Image({self.property.title}, #{self.display_order})"


class PropertyAmenity(models.Model):
    """Through table linking Property and Amenity with optional architectural detail."""

    property = models.ForeignKey(Property, on_delete=models.CASCADE)
    amenity = models.ForeignKey(Amenity, on_delete=models.CASCADE)
    detail = models.CharField(max_length=160, blank=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["property", "amenity"],
                name="unique_property_amenity",
            )
        ]

    def __str__(self):
        return f"{self.property.title} — {self.amenity.name}"


class SavedProperty(models.Model):
    """Customer's saved / shortlisted properties."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="saved_properties",
    )
    property = models.ForeignKey(
        Property,
        on_delete=models.CASCADE,
        related_name="saved_by",
    )
    notes = models.CharField(max_length=240, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["user", "property"],
                name="unique_user_saved_property",
            )
        ]

    def __str__(self):
        return f"{self.user.username} saved {self.property.title}"


class RecentlyViewedProperty(models.Model):
    """Tracks properties recently inspected by an authenticated user."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="recently_viewed_properties",
    )
    property = models.ForeignKey(
        Property,
        on_delete=models.CASCADE,
        related_name="recent_views",
    )
    viewed_at = models.DateTimeField(auto_now=True, db_index=True)

    class Meta:
        ordering = ["-viewed_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["user", "property"],
                name="unique_user_recently_viewed_property",
            )
        ]

    def __str__(self):
        return f"{self.user.username} viewed {self.property.title}"
