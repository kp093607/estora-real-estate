"""Comprehensive pytest / Django REST API test suite covering auth, RBAC, properties, filters, saved, enquiries, and admin analytics."""
import io
import os
import pytest
from PIL import Image
from django.core.files.uploadedfile import SimpleUploadedFile
from django.urls import reverse
from rest_framework.test import APIClient

from apps.accounts.models import User
from apps.agents.models import AgentProfile
from apps.enquiries.models import PropertyEnquiry
from apps.locations.models import Location
from apps.properties.models import Amenity, Property, PropertyCategory, SavedProperty


def make_test_image(name="test.jpg", format_name="JPEG"):
    buf = io.BytesIO()
    Image.new("RGB", (120, 90), color=(216, 203, 184)).save(buf, format=format_name)
    buf.seek(0)
    return SimpleUploadedFile(name, buf.read(), content_type="image/jpeg")


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def base_data(db):
    admin = User.objects.create_user(
        username="admin_tester",
        email="admin_tester@estora.test",
        password="StrongPassword!123",
        role=User.Role.ADMIN,
        is_staff=True,
    )
    customer = User.objects.create_user(
        username="cust_tester",
        email="cust_tester@estora.test",
        password="StrongPassword!123",
        role=User.Role.CUSTOMER,
        first_name="Asha",
        last_name="Verma",
    )
    agent_user = User.objects.create_user(
        username="agent_tester",
        email="agent_tester@estora.test",
        password="StrongPassword!123",
        role=User.Role.AGENT,
        first_name="Rohan",
        last_name="Kapoor",
    )
    agent = AgentProfile.objects.create(
        user=agent_user,
        license_number="TEST-RERA-001",
        office_city="Chennai",
    )
    chennai = Location.objects.create(name="Chennai", slug="chennai", state="Tamil Nadu", country="India")
    mumbai = Location.objects.create(name="Mumbai", slug="mumbai", state="Maharashtra", country="India")
    villas = PropertyCategory.objects.create(name="Luxury Villas", slug="luxury-villas")
    penthouses = PropertyCategory.objects.create(name="Penthouses", slug="penthouses")
    pool = Amenity.objects.create(name="Lap Pool", slug="lap-pool")

    p1 = Property.objects.create(
        title="Villa Aurelia",
        slug="villa-aurelia",
        description="A calm limestone residence with sunlit courtyard.",
        listing_type="sale",
        status="available",
        category=villas,
        location=chennai,
        price=150000000,
        bedrooms=5,
        bathrooms=5,
        area_sqft=6200,
        agent=agent,
        is_featured=True,
    )
    p2 = Property.objects.create(
        title="Seaward Sky Suite",
        slug="seaward-sky-suite",
        description="Coastal penthouse lease in Worli.",
        listing_type="rent",
        status="available",
        category=penthouses,
        location=mumbai,
        price=450000,
        bedrooms=3,
        bathrooms=4,
        area_sqft=3400,
        agent=agent,
        is_featured=False,
    )
    return {
        "admin": admin,
        "customer": customer,
        "agent_user": agent_user,
        "agent": agent,
        "chennai": chennai,
        "mumbai": mumbai,
        "villas": villas,
        "penthouses": penthouses,
        "pool": pool,
        "p1": p1,
        "p2": p2,
    }


@pytest.mark.django_db
def test_register_forces_customer_role_and_issues_tokens(api_client):
    res = api_client.post(
        "/api/auth/register/",
        {
            "username": "new_buyer",
            "email": "new_buyer@estora.test",
            "first_name": "Neha",
            "last_name": "Iyer",
            "password": "ComplexPass!987",
            "password_confirm": "ComplexPass!987",
            "role": "admin",  # Attempted privilege escalation must be ignored
        },
        format="json",
    )
    assert res.status_code == 201
    assert res.data["user"]["role"] == "customer"
    assert "access" in res.data and "refresh" in res.data


@pytest.mark.django_db
def test_login_refresh_profile_and_logout(api_client, base_data):
    login_res = api_client.post(
        "/api/auth/login/",
        {"identifier": "cust_tester@estora.test", "password": "StrongPassword!123"},
        format="json",
    )
    assert login_res.status_code == 200
    access = login_res.data["access"]
    refresh = login_res.data["refresh"]

    api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
    prof_res = api_client.get("/api/auth/profile/")
    assert prof_res.status_code == 200
    assert prof_res.data["email"] == "cust_tester@estora.test"

    patch_res = api_client.patch(
        "/api/auth/profile/",
        {"city": "Coimbatore", "preferred_bedrooms": 4},
        format="json",
    )
    assert patch_res.status_code == 200
    assert patch_res.data["profile"]["city"] == "Coimbatore"

    refresh_res = api_client.post("/api/auth/refresh/", {"refresh": refresh}, format="json")
    assert refresh_res.status_code == 200
    assert "access" in refresh_res.data

    logout_res = api_client.post(
        "/api/auth/logout/", {"refresh": refresh_res.data.get("refresh", refresh)}, format="json"
    )
    assert logout_res.status_code == 200


@pytest.mark.django_db
def test_property_filtering_and_detail_recently_viewed(api_client, base_data):
    res = api_client.get("/api/properties/?location=chennai&listing_type=sale&bedrooms=4")
    assert res.status_code == 200
    assert res.data["count"] == 1
    assert res.data["results"][0]["slug"] == "villa-aurelia"

    api_client.force_authenticate(user=base_data["customer"])
    detail_res = api_client.get(f"/api/properties/{base_data['p1'].slug}/")
    assert detail_res.status_code == 200
    assert detail_res.data["views_count"] == 1

    rv_res = api_client.get("/api/recently-viewed/")
    assert rv_res.status_code == 200
    assert len(rv_res.data) == 1
    assert rv_res.data[0]["property"] == base_data["p1"].id


@pytest.mark.django_db
def test_saved_properties_lifecycle(api_client, base_data):
    api_client.force_authenticate(user=base_data["customer"])
    create_res = api_client.post(
        "/api/saved-properties/",
        {"property": base_data["p1"].id, "notes": "Love courtyard depth"},
        format="json",
    )
    assert create_res.status_code == 201
    assert SavedProperty.objects.count() == 1

    del_res = api_client.delete(f"/api/saved-properties/{base_data['p1'].id}/")
    assert del_res.status_code == 204
    assert SavedProperty.objects.count() == 0


@pytest.mark.django_db
def test_enquiry_submission_and_role_permissions(api_client, base_data):
    # Public enquiry auto-assigns property's agent
    enq_res = api_client.post(
        "/api/enquiries/",
        {
            "property": base_data["p1"].id,
            "full_name": "Vikram Seth",
            "email": "vseth@example.in",
            "phone": "+91 98111 22334",
            "enquiry_type": "viewing",
            "message": "Interested in visiting this Friday afternoon.",
        },
        format="json",
    )
    assert enq_res.status_code == 201
    enquiry_id = enq_res.data["id"]
    assert enq_res.data["assigned_agent"] == base_data["agent"].id

    # Customer cannot update enquiry status
    api_client.force_authenticate(user=base_data["customer"])
    forbidden_res = api_client.patch(
        f"/api/enquiries/{enquiry_id}/", {"status": "scheduled"}, format="json"
    )
    assert forbidden_res.status_code == 403

    # Admin can update status and notes
    api_client.force_authenticate(user=base_data["admin"])
    ok_res = api_client.patch(
        f"/api/admin/enquiries/{enquiry_id}/",
        {"status": "scheduled", "internal_notes": "Booked 4pm"},
        format="json",
    )
    assert ok_res.status_code == 200
    assert ok_res.data["status"] == "scheduled"


@pytest.mark.django_db
def test_admin_only_endpoints_and_property_image_upload(api_client, base_data):
    # Customer denied admin analytics & property creation
    api_client.force_authenticate(user=base_data["customer"])
    assert api_client.get("/api/admin/analytics/").status_code == 403
    assert (
        api_client.post(
            "/api/properties/",
            {"title": "Unauthorized", "description": "Test", "category": base_data["villas"].id, "location": base_data["chennai"].id, "price": 1000, "area_sqft": 500},
            format="json",
        ).status_code
        == 403
    )

    # Admin creates property, uploads image, and queries analytics
    api_client.force_authenticate(user=base_data["admin"])
    create_prop = api_client.post(
        "/api/properties/",
        {
            "title": "Stone Canopy House",
            "description": "Minimalist garden residence in Coimbatore.",
            "listing_type": "sale",
            "status": "available",
            "category": base_data["villas"].id,
            "location": base_data["chennai"].id,
            "price": "95000000",
            "bedrooms": 4,
            "bathrooms": 4,
            "area_sqft": 4800,
            "amenity_ids": [base_data["pool"].id],
        },
        format="json",
    )
    assert create_prop.status_code == 201
    prop_id = create_prop.data["id"]

    img_upload = api_client.post(
        f"/api/properties/{prop_id}/images/",
        {"image": make_test_image("facade.jpg"), "is_primary": "true"},
        format="multipart",
    )
    assert img_upload.status_code == 201
    assert len(img_upload.data) == 1

    # Invalid spoofed file rejected by Pillow validator
    bad_file = SimpleUploadedFile("malware.jpg", b"not-a-real-image", content_type="image/jpeg")
    bad_upload = api_client.post(
        f"/api/properties/{prop_id}/images/",
        {"image": bad_file},
        format="multipart",
    )
    assert bad_upload.status_code == 400

    analytics_res = api_client.get("/api/admin/analytics/")
    assert analytics_res.status_code == 200
    assert analytics_res.data["summary"]["total_properties"] == 3
    assert len(analytics_res.data["distribution"]["by_location"]) == 2
