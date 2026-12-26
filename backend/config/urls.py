"""Root URL routing for ESTORA API and media serving in development."""
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

from apps.analytics.docs_views import ApiDocsView, HealthCheckView

urlpatterns = [
    path("django-admin/", admin.site.urls),
    path("api/health/", HealthCheckView.as_view(), name="api-health"),
    path("api/docs/", ApiDocsView.as_view(), name="api-docs"),
    path("api/auth/", include("apps.accounts.urls")),
    path("api/locations/", include("apps.locations.urls")),
    path("api/agents/", include("apps.agents.urls")),
    path("api/", include("apps.properties.urls")),
    path("api/enquiries/", include("apps.enquiries.urls")),
    path("api/admin/", include("apps.analytics.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
