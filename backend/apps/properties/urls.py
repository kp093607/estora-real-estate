"""URL routes for properties, categories, amenities, saved properties, and recently viewed."""
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    AmenityViewSet,
    PropertyCategoryViewSet,
    PropertyViewSet,
    RecentlyViewedDeleteView,
    RecentlyViewedListView,
    SavedPropertyDeleteView,
    SavedPropertyListCreateView,
)

router = DefaultRouter()
router.register("properties", PropertyViewSet, basename="property")
router.register("categories", PropertyCategoryViewSet, basename="category")
router.register("amenities", AmenityViewSet, basename="amenity")

urlpatterns = [
    path("saved-properties/", SavedPropertyListCreateView.as_view(), name="saved-property-list"),
    path("saved-properties/<int:pk>/", SavedPropertyDeleteView.as_view(), name="saved-property-delete"),
    path("recently-viewed/", RecentlyViewedListView.as_view(), name="recently-viewed-list"),
    path("recently-viewed/<int:pk>/", RecentlyViewedDeleteView.as_view(), name="recently-viewed-delete"),
    path("", include(router.urls)),
]
