"""URL routing for Enquiries."""
from django.urls import path
from .views import EnquiryDetailUpdateView, EnquiryListCreateView

urlpatterns = [
    path("", EnquiryListCreateView.as_view(), name="enquiry-list-create"),
    path("<int:pk>/", EnquiryDetailUpdateView.as_view(), name="enquiry-detail-update"),
]
