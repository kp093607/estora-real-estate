"""
Seed command populating realistic demonstration data for ESTORA.
All sample listings are marked is_demo_listing=True and is_verified=False.
"""
import os
from datetime import date, timedelta
from decimal import Decimal
from pathlib import Path

from django.conf import settings
from django.core.files import File
from django.core.management.base import BaseCommand
from django.db import transaction

from apps.accounts.models import User
from apps.agents.models import AgentProfile
from apps.enquiries.models import PropertyEnquiry
from apps.locations.models import Location
from apps.properties.models import (
    Amenity,
    Property,
    PropertyAmenity,
    PropertyCategory,
    PropertyImage,
    RecentlyViewedProperty,
    SavedProperty,
)


SEED_MEDIA_DIR = Path(settings.MEDIA_ROOT) / "seed_source"


def attach_seed_image(field, filename: str, dest_name: str = None):
    """Attach a real local architectural photograph from media/seed_source."""
    src = SEED_MEDIA_DIR / filename
    if not src.exists():
        return False
    target_name = dest_name or filename
    with src.open("rb") as fp:
        field.save(target_name, File(fp), save=False)
    return True


class Command(BaseCommand):
    help = "Populate ESTORA database with curated demonstration architectural listings, locations, agents, and enquiries."

    def add_arguments(self, parser):
        parser.add_argument(
            "--reset",
            action="store_true",
            help="Remove existing demonstration records before reseeding.",
        )

    @transaction.atomic
    def handle(self, *args, **options):
        if options.get("reset"):
            PropertyImage.objects.all().delete()
            PropertyAmenity.objects.all().delete()
            SavedProperty.objects.all().delete()
            RecentlyViewedProperty.objects.all().delete()
            PropertyEnquiry.objects.all().delete()
            Property.objects.all().delete()
            Amenity.objects.all().delete()
            PropertyCategory.objects.all().delete()
            Location.objects.all().delete()

        admin_pass = os.environ.get("ESTORA_SEED_ADMIN_PASSWORD", "EstoraAdmin#2026")
        user_pass = os.environ.get("ESTORA_SEED_USER_PASSWORD", "EstoraMember#2026")

        admin_user, created = User.objects.get_or_create(
            username="estora_admin",
            defaults={
                "email": "curator@estora.in",
                "first_name": "Raghav",
                "last_name": "Subramanian",
                "phone": "+91 44 4812 9000",
                "role": User.Role.ADMIN,
                "is_staff": True,
                "is_superuser": True,
            },
        )
        if created:
            admin_user.set_password(admin_pass)
            admin_user.save()

        customer_specs = [
            {
                "username": "ananya_rao",
                "email": "ananya.rao@example.in",
                "first_name": "Ananya",
                "last_name": "Rao",
                "phone": "+91 98401 22410",
                "city": "Chennai",
                "preferred_listing_type": "sale",
                "preferred_min_budget": Decimal("80000000"),
                "preferred_max_budget": Decimal("300000000"),
                "preferred_bedrooms": 4,
            },
            {
                "username": "karthik_nair",
                "email": "karthik.nair@example.in",
                "first_name": "Karthik",
                "last_name": "Nair",
                "phone": "+91 99002 51870",
                "city": "Bangalore",
                "preferred_listing_type": "rent",
                "preferred_min_budget": Decimal("200000"),
                "preferred_max_budget": Decimal("600000"),
                "preferred_bedrooms": 3,
            },
        ]
        customers = []
        for spec in customer_specs:
            cust, cust_created = User.objects.get_or_create(
                username=spec["username"],
                defaults={
                    "email": spec["email"],
                    "first_name": spec["first_name"],
                    "last_name": spec["last_name"],
                    "phone": spec["phone"],
                    "role": User.Role.CUSTOMER,
                },
            )
            if cust_created:
                cust.set_password(user_pass)
                cust.save()
                profile = cust.profile
                profile.city = spec["city"]
                profile.preferred_listing_type = spec["preferred_listing_type"]
                profile.preferred_min_budget = spec["preferred_min_budget"]
                profile.preferred_max_budget = spec["preferred_max_budget"]
                profile.preferred_bedrooms = spec["preferred_bedrooms"]
                profile.save()
            customers.append(cust)

        # Locations
        location_specs = [
            {
                "name": "Chennai",
                "slug": "chennai",
                "state": "Tamil Nadu",
                "country": "India",
                "tagline": "Coastal courtyards, Boat Club sanctuaries, and Coromandel light.",
                "description": "Private shaded pavilions and breeze-driven coastal villas across Boat Club Road, Poes Garden, and East Coast Road.",
                "architectural_character": "Deep overhanging eaves, Athangudi and Kota stone plinths, teak louver screens, and monsoon courtyard pools.",
                "image": "hero-villa.jpg",
                "latitude": Decimal("13.082680"),
                "longitude": Decimal("80.270718"),
                "display_order": 1,
            },
            {
                "name": "Coimbatore",
                "slug": "coimbatore",
                "state": "Tamil Nadu",
                "country": "India",
                "tagline": "Western Ghats foothills, tranquil brick-and-stone estates.",
                "description": "Generous single-family garden residences along Race Course and the lush Siruvani foothill belt.",
                "architectural_character": "Exposed earthen brickwork, lime-plaster vaults, and shaded verandah living framed by old rain trees.",
                "image": "villa-courtyard.jpg",
                "latitude": Decimal("11.016845"),
                "longitude": Decimal("76.955832"),
                "display_order": 2,
            },
            {
                "name": "Tiruppur",
                "slug": "tiruppur",
                "state": "Tamil Nadu",
                "country": "India",
                "tagline": "Private acreage estates and contemporary industrialist compounds.",
                "description": "Expansive gated family estates blending serene pastoral gardens with crisp contemporary residential pavilions.",
                "architectural_character": "Low-slung horizontal limestone volumes set inside mature coconut and neem groves.",
                "image": "community-estates.jpg",
                "latitude": Decimal("11.108524"),
                "longitude": Decimal("77.341066"),
                "display_order": 3,
            },
            {
                "name": "Bangalore",
                "slug": "bangalore",
                "state": "Karnataka",
                "country": "India",
                "tagline": "Canopy boulevards, biophilic terraces, and quiet modernist towers.",
                "description": "Design-forward residences in Sadashivanagar, Indiranagar, and Koramangala anchored by year-round temperate climate.",
                "architectural_character": "Board-formed concrete, living planter terraces, timber pergolas, and double-height garden rooms.",
                "image": "concrete-garden-portal.jpg",
                "latitude": Decimal("12.971599"),
                "longitude": Decimal("77.594566"),
                "display_order": 4,
            },
            {
                "name": "Hyderabad",
                "slug": "hyderabad",
                "state": "Telangana",
                "country": "India",
                "tagline": "Deccan basalt ridges and monolithic hillside villas.",
                "description": "Architectural hilltop compounds across Jubilee Hills and Banjara Hills carved seamlessly into ancient granite outcrops.",
                "architectural_character": "Chiseled Deccan stone walls, cantilevered infinity decks, and inward-looking zen courts.",
                "image": "hillside-stone-villas.jpg",
                "latitude": Decimal("17.385044"),
                "longitude": Decimal("78.486671"),
                "display_order": 5,
            },
            {
                "name": "Mumbai",
                "slug": "mumbai",
                "state": "Maharashtra",
                "country": "India",
                "tagline": "Arabian Sea horizon penthouses and heritage coastal suites.",
                "description": "Rare full-floor sky residences along Worli Sea Face, Malabar Hill, and Pali Hill with uninterrupted ocean panoramas.",
                "architectural_character": "Acoustic floor-to-ceiling glazing, warm walnut galleries, and cantilevered sea-facing loggias.",
                "image": "cantilever-glass-pavilion.jpg",
                "latitude": Decimal("19.075984"),
                "longitude": Decimal("72.877656"),
                "display_order": 6,
            },
            {
                "name": "Dubai",
                "slug": "dubai",
                "state": "Dubai",
                "country": "United Arab Emirates",
                "tagline": "Minimalist desert-limestone waterfront estates on international shores.",
                "description": "Select architectural beachfront villas and sky residences in Palm Jumeirah and Emirates Hills for cross-border portfolios.",
                "architectural_character": "Honed travertine facades, thermal-efficient glazing, private marinas, and shaded courtyard pools.",
                "image": "reflection-terrace-dusk.jpg",
                "latitude": Decimal("25.204849"),
                "longitude": Decimal("55.270783"),
                "display_order": 7,
            },
        ]

        locations = {}
        for spec in location_specs:
            img_file = spec.pop("image")
            loc, _ = Location.objects.update_or_create(slug=spec["slug"], defaults=spec)
            if not loc.cover_image:
                attach_seed_image(loc.cover_image, img_file, f"loc-{loc.slug}.jpg")
                loc.save()
            locations[loc.slug] = loc

        # Categories
        category_specs = [
            {
                "name": "Luxury Villas",
                "slug": "luxury-villas",
                "tagline": "Private architectural compounds shaped around courtyards and water.",
                "description": "Standalone multi-pavilion residences offering privacy, landscaped grounds, and bespoke spatial choreography.",
                "image": "hero-villa.jpg",
                "display_order": 1,
            },
            {
                "name": "Modern Apartments",
                "slug": "modern-apartments",
                "tagline": "Low-density vertical residences with generous daylight and proportion.",
                "description": "Thoughtfully planned single- and duplex-level apartments inside boutique architectural buildings.",
                "image": "travertine-stair-gallery.jpg",
                "display_order": 2,
            },
            {
                "name": "Penthouses",
                "slug": "penthouses",
                "tagline": "Elevated crown residences commanding skyline and sea horizons.",
                "description": "Private-lift sky homes featuring wraparound terraces, double-height salons, and horizon decks.",
                "image": "cantilever-glass-pavilion.jpg",
                "display_order": 3,
            },
            {
                "name": "Premium Residences",
                "slug": "premium-residences",
                "tagline": "Crafted townhomes and gated sanctuaries with timeless material palettes.",
                "description": "Architectural residences balancing quiet community greenery with refined interior craftsmanship.",
                "image": "villa-courtyard.jpg",
                "display_order": 4,
            },
            {
                "name": "Waterfront Homes",
                "slug": "waterfront-homes",
                "tagline": "Residences tuned to ocean breezes, estuaries, and reflective water.",
                "description": "Coastal and lakeside homes engineered for humidity resilience, cross-ventilation, and horizon views.",
                "image": "reflection-terrace-dusk.jpg",
                "display_order": 5,
            },
            {
                "name": "Investment Properties",
                "slug": "investment-properties",
                "tagline": "Blue-chip architectural assets across India and international corridors.",
                "description": "High-pedigree residential assets selected for enduring design quality and long-term capital resilience.",
                "image": "community-estates.jpg",
                "display_order": 6,
            },
        ]

        categories = {}
        for spec in category_specs:
            img_file = spec.pop("image")
            cat, _ = PropertyCategory.objects.update_or_create(slug=spec["slug"], defaults=spec)
            if not cat.cover_image:
                attach_seed_image(cat.cover_image, img_file, f"cat-{cat.slug}.jpg")
                cat.save()
            categories[cat.slug] = cat

        # Amenities
        amenity_specs = [
            ("Infinity Lap Pool", "Waves", "Wellness"),
            ("Central Courtyard", "Trees", "Architecture"),
            ("Teak Sun Louvers", "Sun", "Architecture"),
            ("Private Elevator", "ArrowUpDown", "Convenience"),
            ("Acoustic Study", "BookOpen", "Architecture"),
            ("Smart Climate Control", "Thermometer", "Sustainability"),
            ("EV Charging Bay", "Zap", "Sustainability"),
            ("24/7 Estate Concierge", "ShieldCheck", "Security"),
            ("Sky Terrace Deck", "Compass", "Wellness"),
            ("Rainwater Harvesting", "Droplets", "Sustainability"),
            ("Staff Quarters", "Home", "Convenience"),
            ("Wine & Tea Cellar", "Wine", "Lifestyle"),
        ]
        amenities = {}
        for name, icon, cat_name in amenity_specs:
            am, _ = Amenity.objects.get_or_create(
                name=name,
                defaults={"icon_name": icon, "category": cat_name},
            )
            amenities[name] = am

        # Agents
        agent_specs = [
            {
                "username": "arjun_menon",
                "email": "arjun.menon@estora.in",
                "first_name": "Arjun",
                "last_name": "Menon",
                "phone": "+91 98400 71201",
                "license_number": "TN-RERA-EST-1042",
                "title": "Principal Architectural Advisor",
                "experience_years": 14,
                "specialization": "Coastal Villas & Heritage Bungalows",
                "office_city": "Chennai",
                "languages": "English, Tamil, Malayalam",
                "bio": "Trained originally as a conservation architect before advising private family offices across Chennai, Coimbatore, and East Coast Road estates.",
            },
            {
                "username": "meera_deshmukh",
                "email": "meera.deshmukh@estora.in",
                "first_name": "Meera",
                "last_name": "Deshmukh",
                "phone": "+91 98201 44980",
                "license_number": "MH-RERA-EST-2089",
                "title": "Director, Sky Residences",
                "experience_years": 12,
                "specialization": "Sea-Facing Penthouses & Urban Mansions",
                "office_city": "Mumbai",
                "languages": "English, Marathi, Hindi",
                "bio": "Specializes in trophy penthouses and discreet off-market mandates across South Mumbai, Worli, and the Arabian Sea corridor.",
            },
            {
                "username": "vikramaditya_reddy",
                "email": "vikram.reddy@estora.in",
                "first_name": "Vikramaditya",
                "last_name": "Reddy",
                "phone": "+91 98490 33115",
                "license_number": "TS-RERA-EST-3310",
                "title": "Senior Partner, Southern Estates",
                "experience_years": 11,
                "specialization": "Modernist Courtyards & Ridge Estates",
                "office_city": "Bangalore",
                "languages": "English, Telugu, Kannada",
                "bio": "Leads architectural acquisitions across Sadashivanagar, Indiranagar, and Jubilee Hills with a focus on sustainable materiality.",
            },
            {
                "username": "kavya_krishnan",
                "email": "kavya.krishnan@estora.in",
                "first_name": "Kavya",
                "last_name": "Krishnan",
                "phone": "+971 50 842 1904",
                "license_number": "DXB-BRN-EST-5104",
                "title": "Cross-Border Portfolio Advisor",
                "experience_years": 9,
                "specialization": "Waterfront Villas & Global Portfolios",
                "office_city": "Dubai",
                "languages": "English, Hindi, Tamil",
                "bio": "Advises Indian NRI families and international investors on architectural waterfront holdings in Dubai and Western Tamil Nadu.",
            },
        ]

        agents = {}
        for spec in agent_specs:
            user_obj, u_created = User.objects.get_or_create(
                username=spec["username"],
                defaults={
                    "email": spec["email"],
                    "first_name": spec["first_name"],
                    "last_name": spec["last_name"],
                    "phone": spec["phone"],
                    "role": User.Role.AGENT,
                },
            )
            if u_created:
                user_obj.set_password(user_pass)
                user_obj.save()

            agent_profile, _ = AgentProfile.objects.update_or_create(
                user=user_obj,
                defaults={
                    "license_number": spec["license_number"],
                    "title": spec["title"],
                    "experience_years": spec["experience_years"],
                    "specialization": spec["specialization"],
                    "office_city": spec["office_city"],
                    "languages": spec["languages"],
                    "bio": spec["bio"],
                    "is_featured": True,
                    "is_active": True,
                },
            )
            agents[spec["username"]] = agent_profile

        # Curated Demonstration Properties
        property_specs = [
            {
                "title": "The Cantilever Pavilion",
                "slug": "the-cantilever-pavilion-chennai",
                "subtitle": "Travertine & teak coastal villa oriented toward morning sea winds.",
                "description": (
                    "Conceived around a 22-meter reflection lap pool and dual shaded verandahs, The Cantilever Pavilion "
                    "separates private sleeping quarters from an open-span entertaining gallery via a calm water court. "
                    "Operable Burma teak louvers modulate intense coastal glare while preserving natural cross-ventilation."
                ),
                "architectural_notes": "Monolithic post-tensioned limestone overhang; honed travertine floors; acoustic cedar soffits.",
                "listing_type": "sale",
                "status": "available",
                "category": "luxury-villas",
                "location": "chennai",
                "neighborhood": "Boat Club Road",
                "address_line": "14 Boat Club Avenue, R.A. Puram",
                "price": Decimal("285000000"),
                "bedrooms": 5,
                "bathrooms": 6,
                "area_sqft": 8400,
                "plot_area_sqft": 11200,
                "built_year": 2025,
                "floor_number": 1,
                "total_floors": 2,
                "facing": "East",
                "furnishing": "semi_furnished",
                "agent": "arjun_menon",
                "is_featured": True,
                "views_count": 342,
                "images": ["hero-villa.jpg", "villa-courtyard.jpg", "story-threshold.jpg", "story-proportion.jpg"],
                "amenities": [
                    "Infinity Lap Pool",
                    "Central Courtyard",
                    "Teak Sun Louvers",
                    "Acoustic Study",
                    "Smart Climate Control",
                    "Rainwater Harvesting",
                    "Staff Quarters",
                ],
            },
            {
                "title": "Aurelia Courtyard House",
                "slug": "aurelia-courtyard-house-coimbatore",
                "subtitle": "Limestone colonnade residence around a mature olive and water court.",
                "description": (
                    "Positioned along Coimbatore's quiet Race Course enclave, Aurelia Courtyard House draws every living space "
                    "inward toward a tranquil central garden basin. Deep shaded timber walkways bridge the main salon, library, "
                    "and guest wing without exposing interiors to midday heat."
                ),
                "architectural_notes": "Hand-dressed beige limestone masonry, oiled Burmese teak columns, passive stack-effect skylights.",
                "listing_type": "sale",
                "status": "available",
                "category": "luxury-villas",
                "location": "coimbatore",
                "neighborhood": "Race Course",
                "address_line": "8 Thomas Park Lane, Race Course",
                "price": Decimal("112000000"),
                "bedrooms": 4,
                "bathrooms": 5,
                "area_sqft": 5800,
                "plot_area_sqft": 8200,
                "built_year": 2024,
                "floor_number": 1,
                "total_floors": 2,
                "facing": "North-East",
                "furnishing": "semi_furnished",
                "agent": "arjun_menon",
                "is_featured": True,
                "views_count": 268,
                "images": ["villa-courtyard.jpg", "colonnade-water-court.jpg", "concrete-garden-portal.jpg"],
                "amenities": [
                    "Central Courtyard",
                    "Teak Sun Louvers",
                    "Rainwater Harvesting",
                    "EV Charging Bay",
                    "Acoustic Study",
                ],
            },
            {
                "title": "Horizon Crest Sky Residence",
                "slug": "horizon-crest-sky-residence-mumbai",
                "subtitle": "Full-floor sea-facing penthouse with double-height travertine salon.",
                "description": (
                    "Commanding 270-degree views across the Arabian Sea, Horizon Crest occupies the entire 44th level with "
                    "private elevator arrival, wraparound monsoon-protected loggias, and a sculptural spiral stair leading to a quiet rooftop study."
                ),
                "architectural_notes": "Triple-glazed marine-grade bronze frames, bookmatched Italian travertine hearth, private sky terrace.",
                "listing_type": "sale",
                "status": "available",
                "category": "penthouses",
                "location": "mumbai",
                "neighborhood": "Worli Sea Face",
                "address_line": "Level 44, Samudra Crest, Worli",
                "price": Decimal("420000000"),
                "bedrooms": 4,
                "bathrooms": 5,
                "area_sqft": 6200,
                "plot_area_sqft": None,
                "built_year": 2025,
                "floor_number": 44,
                "total_floors": 46,
                "facing": "West",
                "furnishing": "fully_furnished",
                "agent": "meera_deshmukh",
                "is_featured": True,
                "views_count": 419,
                "images": ["cantilever-glass-pavilion.jpg", "story-proportion.jpg", "travertine-stair-gallery.jpg"],
                "amenities": [
                    "Private Elevator",
                    "Sky Terrace Deck",
                    "24/7 Estate Concierge",
                    "Smart Climate Control",
                    "Wine & Tea Cellar",
                ],
            },
            {
                "title": "Rain Tree Terraces",
                "slug": "rain-tree-terraces-bangalore",
                "subtitle": "Duplex garden residence immersed in Sadashivanagar's canopy.",
                "description": (
                    "Occupying two generous floors inside an eight-residence architectural building, Rain Tree Terraces frames "
                    "mature avenue foliage through tall sliding bronze frames and a private double-height living veranda."
                ),
                "architectural_notes": "Board-formed architectural concrete paired with warm white oak joinery and planted perimeter balconies.",
                "listing_type": "sale",
                "status": "available",
                "category": "modern-apartments",
                "location": "bangalore",
                "neighborhood": "Sadashivanagar",
                "address_line": "21 Sankey Tank Crescent, Sadashivanagar",
                "price": Decimal("87500000"),
                "bedrooms": 4,
                "bathrooms": 4,
                "area_sqft": 4100,
                "plot_area_sqft": None,
                "built_year": 2024,
                "floor_number": 5,
                "total_floors": 8,
                "facing": "North",
                "furnishing": "semi_furnished",
                "agent": "vikramaditya_reddy",
                "is_featured": True,
                "views_count": 215,
                "images": ["concrete-garden-portal.jpg", "story-threshold.jpg", "travertine-stair-gallery.jpg"],
                "amenities": [
                    "Private Elevator",
                    "EV Charging Bay",
                    "24/7 Estate Concierge",
                    "Smart Climate Control",
                    "Acoustic Study",
                ],
            },
            {
                "title": "Basalt Ridge Retreat",
                "slug": "basalt-ridge-retreat-hyderabad",
                "subtitle": "Hillside monolith residence built around natural Deccan boulders.",
                "description": (
                    "Set upon an elevated crest in Jubilee Hills, Basalt Ridge anchors living pavilions directly into preserved "
                    "granite formations, linking formal dining, private suites, and an infinity deck overlooking serene gardens."
                ),
                "architectural_notes": "Split-face local basalt walls, weathered brass soffits, zero-threshold sliding terrace doors.",
                "listing_type": "sale",
                "status": "available",
                "category": "premium-residences",
                "location": "hyderabad",
                "neighborhood": "Jubilee Hills",
                "address_line": "Road No. 45 Ridgecrest, Jubilee Hills",
                "price": Decimal("164000000"),
                "bedrooms": 5,
                "bathrooms": 6,
                "area_sqft": 7150,
                "plot_area_sqft": 9600,
                "built_year": 2025,
                "floor_number": 1,
                "total_floors": 3,
                "facing": "East",
                "furnishing": "semi_furnished",
                "agent": "vikramaditya_reddy",
                "is_featured": True,
                "views_count": 184,
                "images": ["hillside-stone-villas.jpg", "community-estates.jpg", "villa-courtyard.jpg"],
                "amenities": [
                    "Infinity Lap Pool",
                    "Central Courtyard",
                    "Smart Climate Control",
                    "EV Charging Bay",
                    "Staff Quarters",
                ],
            },
            {
                "title": "Estuary Monolith Villa",
                "slug": "estuary-monolith-villa-chennai",
                "subtitle": "Quiet coastal estate on East Coast Road with private horizon deck.",
                "description": (
                    "A minimalist beachside sanctuary crafted for long weekends and multi-generational living, featuring lime-washed "
                    "interior vaults, shaded pool decks, and salt-resistant architectural bronze glazing."
                ),
                "architectural_notes": "Marine-grade concrete shell, solid teak louvered shutters, elevated plinth above coastal dunes.",
                "listing_type": "sale",
                "status": "available",
                "category": "waterfront-homes",
                "location": "chennai",
                "neighborhood": "East Coast Road",
                "address_line": "19 Seaward Enclave, Akkarai ECR",
                "price": Decimal("198000000"),
                "bedrooms": 4,
                "bathrooms": 5,
                "area_sqft": 6400,
                "plot_area_sqft": 10500,
                "built_year": 2024,
                "floor_number": 1,
                "total_floors": 2,
                "facing": "East",
                "furnishing": "fully_furnished",
                "agent": "arjun_menon",
                "is_featured": False,
                "views_count": 159,
                "images": ["reflection-terrace-dusk.jpg", "hero-villa.jpg", "colonnade-water-court.jpg"],
                "amenities": [
                    "Infinity Lap Pool",
                    "Teak Sun Louvers",
                    "Rainwater Harvesting",
                    "24/7 Estate Concierge",
                ],
            },
            {
                "title": "Noyyal Verandah Estate",
                "slug": "noyyal-verandah-estate-tiruppur",
                "subtitle": "Gated pastoral compound surrounded by mature coconut and neem groves.",
                "description": (
                    "Expansive horizontal architecture tailored for serene family stewardship in Tiruppur, offering wide stone "
                    "verandahs, detached guest studio, and natural orchard landscaping."
                ),
                "architectural_notes": "Locally quarried sandstone floors, terracotta roof tiles, deep shaded colonnades.",
                "listing_type": "sale",
                "status": "available",
                "category": "luxury-villas",
                "location": "tiruppur",
                "neighborhood": "Avinashi Garden Belt",
                "address_line": "6 Sanctuary Grove, Avinashi Road",
                "price": Decimal("69000000"),
                "bedrooms": 4,
                "bathrooms": 4,
                "area_sqft": 4900,
                "plot_area_sqft": 14000,
                "built_year": 2023,
                "floor_number": 1,
                "total_floors": 2,
                "facing": "North",
                "furnishing": "semi_furnished",
                "agent": "kavya_krishnan",
                "is_featured": False,
                "views_count": 112,
                "images": ["community-estates.jpg", "villa-courtyard.jpg", "story-material.jpg"],
                "amenities": [
                    "Central Courtyard",
                    "Rainwater Harvesting",
                    "EV Charging Bay",
                    "Staff Quarters",
                ],
            },
            {
                "title": "Indiranagar Atelier Loft",
                "slug": "indiranagar-atelier-loft-bangalore",
                "subtitle": "Leased architectural duplex with private planted gallery terrace.",
                "description": (
                    "Available for discerning executive lease, this quiet Indiranagar residence pairs board-formed concrete walls "
                    "with an intimate landscaped terrace and bespoke acoustic workroom."
                ),
                "architectural_notes": "Exposed concrete soffits, concealed linear daylight washes, bespoke walnut cabinetry.",
                "listing_type": "rent",
                "status": "available",
                "category": "modern-apartments",
                "location": "bangalore",
                "neighborhood": "100 Feet Road Enclave",
                "address_line": "12th Main Calm Lane, Indiranagar",
                "price": Decimal("340000"),
                "bedrooms": 3,
                "bathrooms": 3,
                "area_sqft": 3100,
                "plot_area_sqft": None,
                "built_year": 2024,
                "floor_number": 3,
                "total_floors": 5,
                "facing": "East",
                "furnishing": "fully_furnished",
                "agent": "vikramaditya_reddy",
                "is_featured": False,
                "views_count": 143,
                "images": ["story-threshold.jpg", "concrete-garden-portal.jpg", "story-material.jpg"],
                "amenities": [
                    "Private Elevator",
                    "Acoustic Study",
                    "Smart Climate Control",
                    "EV Charging Bay",
                ],
            },
            {
                "title": "Malabar Promenade Suite",
                "slug": "malabar-promenade-suite-mumbai",
                "subtitle": "Refined coastal residence available for long-term diplomatic or private lease.",
                "description": (
                    "Overlooking the lush canopy of Hanging Gardens toward Back Bay, this full-wing residence offers calm museum-grade "
                    "wall proportions, travertine gallery halls, and white-glove building concierge."
                ),
                "architectural_notes": "Honed travertine gallery floors, sculptural curved plaster circulation, sound-isolated glazing.",
                "listing_type": "rent",
                "status": "available",
                "category": "waterfront-homes",
                "location": "mumbai",
                "neighborhood": "Malabar Hill",
                "address_line": "Ridge Walk Residences, Malabar Hill",
                "price": Decimal("575000"),
                "bedrooms": 4,
                "bathrooms": 4,
                "area_sqft": 3850,
                "plot_area_sqft": None,
                "built_year": 2023,
                "floor_number": 16,
                "total_floors": 24,
                "facing": "South-West",
                "furnishing": "fully_furnished",
                "agent": "meera_deshmukh",
                "is_featured": True,
                "views_count": 204,
                "images": ["travertine-stair-gallery.jpg", "cantilever-glass-pavilion.jpg", "story-proportion.jpg"],
                "amenities": [
                    "Private Elevator",
                    "24/7 Estate Concierge",
                    "Smart Climate Control",
                    "Wine & Tea Cellar",
                ],
            },
            {
                "title": "Palm Dune Pavilion",
                "slug": "palm-dune-pavilion-dubai",
                "subtitle": "Minimalist travertine beachfront villa on Palm Jumeirah crescent.",
                "description": (
                    "An international flagship holding sculpted in light-toned travertine and architectural bronze, opening directly "
                    "onto a private calm lagoon shoreline with shaded outdoor dining colonnade."
                ),
                "architectural_notes": "Low-iron solar glazing, sand-blasted limestone facade, subterranean collector garage.",
                "listing_type": "sale",
                "status": "available",
                "category": "investment-properties",
                "location": "dubai",
                "neighborhood": "Palm Crescent",
                "address_line": "Frond Crescent Plot 18, Palm Jumeirah",
                "price": Decimal("365000000"),
                "bedrooms": 5,
                "bathrooms": 6,
                "area_sqft": 7900,
                "plot_area_sqft": 9800,
                "built_year": 2025,
                "floor_number": 1,
                "total_floors": 2,
                "facing": "West",
                "furnishing": "fully_furnished",
                "agent": "kavya_krishnan",
                "is_featured": True,
                "views_count": 289,
                "images": ["hero-villa.jpg", "reflection-terrace-dusk.jpg", "villa-courtyard.jpg"],
                "amenities": [
                    "Infinity Lap Pool",
                    "Sky Terrace Deck",
                    "Smart Climate Control",
                    "24/7 Estate Concierge",
                    "Wine & Tea Cellar",
                ],
            },
            {
                "title": "Banjara Stone Enclave",
                "slug": "banjara-stone-enclave-hyderabad",
                "subtitle": "Architectural courtyard villa reserved under private client review.",
                "description": (
                    "Thoughtful indoor-outdoor spatial rhythm with tranquil reflecting basins and double-height natural light shafts "
                    "tucked into a quiet Banjara Hills cul-de-sac."
                ),
                "architectural_notes": "Lime-plaster finishes, local granite plinths, rainwater-fed courtyard pond.",
                "listing_type": "sale",
                "status": "reserved",
                "category": "investment-properties",
                "location": "hyderabad",
                "neighborhood": "Banjara Hills",
                "address_line": "Road No. 12 Whispering Enclave",
                "price": Decimal("128000000"),
                "bedrooms": 4,
                "bathrooms": 5,
                "area_sqft": 5200,
                "plot_area_sqft": 6800,
                "built_year": 2024,
                "floor_number": 1,
                "total_floors": 2,
                "facing": "East",
                "furnishing": "semi_furnished",
                "agent": "vikramaditya_reddy",
                "is_featured": False,
                "views_count": 131,
                "images": ["colonnade-water-court.jpg", "story-material.jpg", "community-estates.jpg"],
                "amenities": [
                    "Central Courtyard",
                    "Rainwater Harvesting",
                    "EV Charging Bay",
                ],
            },
            {
                "title": "Siruvani Foothill Manor",
                "slug": "siruvani-foothill-manor-coimbatore",
                "subtitle": "Recently placed stone hillside sanctuary overlooking reserve greenery.",
                "description": (
                    "Completed hillside family residence featuring terracotta pergola walks, limestone terraces, and panoramic "
                    "monsoon mist views toward the Western Ghats."
                ),
                "architectural_notes": "Hand-laid hill stone retaining walls, deep shaded roof overhangs, courtyard garden.",
                "listing_type": "sale",
                "status": "sold",
                "category": "premium-residences",
                "location": "coimbatore",
                "neighborhood": "Siruvani Corridor",
                "address_line": "Estate Plot 4, Foothill Ridge",
                "price": Decimal("76000000"),
                "bedrooms": 4,
                "bathrooms": 4,
                "area_sqft": 4650,
                "plot_area_sqft": 12000,
                "built_year": 2023,
                "floor_number": 1,
                "total_floors": 2,
                "facing": "North-West",
                "furnishing": "semi_furnished",
                "agent": "arjun_menon",
                "is_featured": False,
                "views_count": 195,
                "images": ["hillside-stone-villas.jpg", "community-estates.jpg"],
                "amenities": [
                    "Central Courtyard",
                    "Rainwater Harvesting",
                    "Staff Quarters",
                ],
            },
        ]

        created_properties = []
        for p_spec in property_specs:
            img_files = p_spec.pop("images")
            am_names = p_spec.pop("amenities")
            cat_slug = p_spec.pop("category")
            loc_slug = p_spec.pop("location")
            agent_username = p_spec.pop("agent")

            prop, p_created = Property.objects.update_or_create(
                slug=p_spec["slug"],
                defaults={
                    **p_spec,
                    "category": categories[cat_slug],
                    "location": locations[loc_slug],
                    "agent": agents[agent_username],
                    "is_demo_listing": True,
                    "is_verified": False,
                    "floor_plan_notes": (
                        "Schematic pavilion layout demonstrating living gallery, tranquil courtyard core, "
                        "private sleeping suite wing, and water terrace proportion."
                    ),
                },
            )
            if not prop.floor_plan_image:
                attach_seed_image(prop.floor_plan_image, "floorplan-atelier.jpg", f"fp-{prop.slug}.jpg")
                prop.save()

            if p_created or not prop.images.exists():
                prop.images.all().delete()
                for idx, fname in enumerate(img_files):
                    img_obj = PropertyImage(
                        property=prop,
                        alt_text=f"{prop.title} — architectural view {idx + 1}",
                        caption=f"{prop.neighborhood}, {prop.location.name} architectural study",
                        is_primary=(idx == 0),
                        display_order=idx,
                    )
                    attach_seed_image(img_obj.image, fname, f"prop-{prop.id}-{idx}-{fname}")
                    img_obj.save()

            for am_name in am_names:
                am = amenities.get(am_name)
                if am:
                    PropertyAmenity.objects.get_or_create(property=prop, amenity=am)

            created_properties.append(prop)

        # Seed customer activity & realistic enquiries if empty
        if customers and created_properties:
            ananya = customers[0]
            karthik = customers[1]
            SavedProperty.objects.get_or_create(
                user=ananya,
                property=created_properties[0],
                defaults={"notes": "Compare East-facing verandah dimensions"},
            )
            SavedProperty.objects.get_or_create(
                user=ananya,
                property=created_properties[1],
                defaults={"notes": "Quiet courtyard garden alignment"},
            )
            SavedProperty.objects.get_or_create(
                user=karthik,
                property=created_properties[7],
            )
            RecentlyViewedProperty.objects.get_or_create(user=ananya, property=created_properties[0])
            RecentlyViewedProperty.objects.get_or_create(user=ananya, property=created_properties[2])
            RecentlyViewedProperty.objects.get_or_create(user=karthik, property=created_properties[3])

            if not PropertyEnquiry.objects.exists():
                PropertyEnquiry.objects.create(
                    user=ananya,
                    property=created_properties[0],
                    assigned_agent=created_properties[0].agent,
                    full_name="Ananya Rao",
                    email="ananya.rao@example.in",
                    phone="+91 98401 22410",
                    enquiry_type=PropertyEnquiry.EnquiryType.VIEWING,
                    preferred_visit_date=date.today() + timedelta(days=5),
                    message="Requesting a late afternoon walkthrough of The Cantilever Pavilion with the structural dossier.",
                    status=PropertyEnquiry.Status.SCHEDULED,
                    internal_notes="Confirmed 4:30 PM private viewing with Arjun Menon.",
                )
                PropertyEnquiry.objects.create(
                    user=karthik,
                    property=created_properties[7],
                    assigned_agent=created_properties[7].agent,
                    full_name="Karthik Nair",
                    email="karthik.nair@example.in",
                    phone="+91 99002 51870",
                    enquiry_type=PropertyEnquiry.EnquiryType.PRICING,
                    message="Could you share lease tenure flexibility and acoustic specifications for the study?",
                    status=PropertyEnquiry.Status.IN_REVIEW,
                    internal_notes="Preparing 24-month corporate lease summary.",
                )
                PropertyEnquiry.objects.create(
                    property=created_properties[2],
                    assigned_agent=created_properties[2].agent,
                    full_name="Siddharth Kulkarni",
                    email="s.kulkarni@example.in",
                    phone="+91 98211 77420",
                    enquiry_type=PropertyEnquiry.EnquiryType.VIEWING,
                    preferred_visit_date=date.today() + timedelta(days=8),
                    message="Interested in private elevator specs and sea-facing acoustic glazing performance.",
                    status=PropertyEnquiry.Status.PENDING,
                )
                PropertyEnquiry.objects.create(
                    enquiry_type=PropertyEnquiry.EnquiryType.GENERAL,
                    assigned_agent=agents["arjun_menon"],
                    full_name="Devika Sengupta",
                    email="devika.sengupta@example.in",
                    phone="+91 98300 18290",
                    message="Seeking advisory representation for a coastal courtyard residence in Chennai or Pondicherry.",
                    status=PropertyEnquiry.Status.CONTACTED,
                    internal_notes="Initial discovery call completed.",
                )

        self.stdout.write(
            self.style.SUCCESS(
                f"ESTORA seeded successfully: {Location.objects.count()} locations, "
                f"{PropertyCategory.objects.count()} categories, {AgentProfile.objects.count()} agents, "
                f"{Property.objects.count()} demonstration properties."
            )
        )
