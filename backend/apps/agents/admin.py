from django.contrib import admin
from .models import AgentProfile


@admin.register(AgentProfile)
class AgentProfileAdmin(admin.ModelAdmin):
    list_display = ("full_name", "license_number", "office_city", "experience_years", "is_featured", "is_active")
    list_filter = ("office_city", "is_featured", "is_active")
    search_fields = ("user__first_name", "user__last_name", "license_number", "specialization")
