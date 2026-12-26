from django.contrib import admin
from .models import PropertyEnquiry


@admin.register(PropertyEnquiry)
class PropertyEnquiryAdmin(admin.ModelAdmin):
    list_display = ("full_name", "email", "enquiry_type", "property", "assigned_agent", "status", "created_at")
    list_filter = ("status", "enquiry_type")
    search_fields = ("full_name", "email", "message", "property__title")
