"""URL routing for Admin analytics, customer, and enquiry endpoints."""
from django.urls import path

from .views import (
    AdminAnalyticsView,
    AdminCustomerDetailView,
    AdminCustomerListView,
    AdminEnquiryListView,
    AdminEnquiryUpdateView,
)

urlpatterns = [
    path("analytics/", AdminAnalyticsView.as_view(), name="admin-analytics"),
    path("customers/", AdminCustomerListView.as_view(), name="admin-customer-list"),
    path("customers/<int:pk>/", AdminCustomerDetailView.as_view(), name="admin-customer-detail"),
    path("enquiries/", AdminEnquiryListView.as_view(), name="admin-enquiry-list"),
    path("enquiries/<int:pk>/", AdminEnquiryUpdateView.as_view(), name="admin-enquiry-update"),
]
