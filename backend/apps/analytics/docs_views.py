"""API Documentation and Health Check views."""
from django.db import connection
from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView


class HealthCheckView(APIView):
    """GET /api/health/ — verifies Django + database readiness."""

    permission_classes = (permissions.AllowAny,)

    def get(self, request):
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
            cursor.fetchone()
        return Response({"status": "ok", "service": "estora-api"})


class ApiDocsView(APIView):
    """GET /api/docs/ — structured endpoint catalog for ESTORA REST API."""

    permission_classes = (permissions.AllowAny,)

    def get(self, request):
        return Response(
            {
                "name": "ESTORA Architectural Real Estate API",
                "version": "1.0.0",
                "authentication": "Bearer JWT (djangorestframework-simplejwt)",
                "endpoints": {
                    "auth": [
                        "POST /api/auth/register/",
                        "POST /api/auth/login/",
                        "POST /api/auth/refresh/",
                        "POST /api/auth/logout/",
                        "GET /api/auth/profile/",
                        "PATCH /api/auth/profile/",
                        "POST /api/auth/change-password/",
                    ],
                    "properties": [
                        "GET /api/properties/ (filters: search, location, category, listing_type, status, min_price, max_price, bedrooms, bathrooms, min_area, max_area, is_featured, ordering, page)",
                        "GET /api/properties/<id_or_slug>/",
                        "POST /api/properties/ (admin)",
                        "PUT|PATCH /api/properties/<id_or_slug>/ (admin or assigned agent)",
                        "DELETE /api/properties/<id_or_slug>/ (admin)",
                        "GET|POST /api/properties/<id_or_slug>/images/",
                        "PATCH|DELETE /api/properties/<id_or_slug>/images/<image_id>/",
                        "GET|POST /api/categories/",
                        "GET|POST /api/amenities/",
                    ],
                    "locations": [
                        "GET /api/locations/",
                        "POST|PATCH|DELETE /api/locations/<id_or_slug>/ (admin)",
                    ],
                    "agents": [
                        "GET /api/agents/",
                        "POST|PATCH|DELETE /api/agents/<id>/ (admin)",
                    ],
                    "customer": [
                        "GET|POST /api/saved-properties/",
                        "DELETE /api/saved-properties/<id>/",
                        "GET|POST /api/recently-viewed/",
                        "DELETE /api/recently-viewed/<id>/",
                    ],
                    "enquiries": [
                        "GET /api/enquiries/",
                        "POST /api/enquiries/",
                        "PATCH /api/enquiries/<id>/",
                    ],
                    "admin": [
                        "GET /api/admin/analytics/",
                        "GET /api/admin/customers/",
                        "GET|PATCH /api/admin/customers/<id>/",
                        "GET /api/admin/enquiries/",
                        "PATCH /api/admin/enquiries/<id>/",
                    ],
                },
            }
        )
