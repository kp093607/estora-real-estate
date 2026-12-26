# ESTORA — Architectural Real Estate Platform

**Tagline:** *Find Your Place Beyond Ordinary.*

ESTORA is an interactive, motion-driven luxury real estate platform pairing a **React 18 + Webpack 5 + Three.js / R3F + GSAP + Lenis + Framer Motion** frontend with a **Django + Django REST Framework + Simple JWT** backend. Curated across Chennai, Coimbatore, Tiruppur, Bangalore, Hyderabad, Mumbai, and Dubai.

---

## Architecture & Stack

### Frontend (`/frontend`)
- **React 18** (JavaScript ES6+, zero TypeScript/TSX)
- **Webpack 5** + Babel bundler (code-split Three.js and motion vendor chunks)
- **Redux Toolkit** & **React Redux** (`ui`, `auth`, `properties`, `saved` slices)
- **React Router v6** (26 public, customer, and admin routes)
- **Bootstrap 5** grid & layout foundation paired with bespoke ESTORA CSS tokens (`Light: Atelier Daylight #F5F1E9`, `Dark: Nocturne Monograph #191A18`)
- **GSAP + ScrollTrigger** (hero choreography, pinned 3-chapter architectural storytelling, horizontal collections scroll gallery)
- **Lenis** smooth scroll synchronized with `ScrollTrigger` and `prefers-reduced-motion`
- **Framer Motion** (route transitions, toast feedback, mobile drawer, tactile controls)
- **Three.js + React Three Fiber + Drei** (interactive cantilevered architectural pavilion with preset viewpoints & graceful photographic fallback)
- **Axios** (JWT bearer attachment and automatic refresh rotation)
- **Lucide React** icons

### Backend (`/backend`)
- **Python / Django / Django REST Framework / Simple JWT**
- **SQLite** default for development; **MySQL** (`DB_ENGINE=mysql`) supported for production
- **Storage** (`STORAGE_BACKEND=local|cloudinary|s3`) configurable via environment variables
- **Optional Redis & Celery** (`USE_CELERY=True`) guarded cleanly behind environment settings
- **Modular Apps**: `accounts`, `locations`, `agents`, `properties`, `enquiries`, `analytics`

---

## Project Structure

```text
ESTORA/
├── backend/
│   ├── config/              # Settings, URLs, WSGI/ASGI, optional Celery
│   ├── common/              # Permissions, pagination, validators, exception handler, storage
│   ├── apps/
│   │   ├── accounts/        # Custom User, UserProfile, JWT auth endpoints
│   │   ├── locations/       # Regional markets & cities
│   │   ├── agents/          # AgentProfile & user provisioning
│   │   ├── properties/      # Categories, Amenities, Properties, Gallery Images, Saved, RecentlyViewed, seed_estora
│   │   ├── enquiries/       # Public/Client enquiries & workflow status updates
│   │   └── analytics/       # Admin KPIs, charts data, customers & enquiry queue, /api/docs/
│   ├── media/               # Uploaded & seeded architectural photography
│   ├── tests/               # Pytest + DRF API suite
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── public/index.html
│   ├── src/
│   │   ├── components/      # common, forms, motion (3D villa, cursor, preloader), navigation, property
│   │   ├── hooks/           # useLenis, useReducedMotionPref, useDocumentTitle
│   │   ├── layouts/         # MainLayout, DashboardLayout
│   │   ├── pages/           # home, properties, property-details, locations, about, agents, contact, auth, dashboard, admin
│   │   ├── services/        # apiClient, estoraApi
│   │   ├── store/           # Redux Toolkit store & slices
│   │   ├── styles/          # tokens.css & global.css
│   │   ├── utils/           # INR currency & area formatters, local image registry
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   ├── webpack.config.js
│   └── .env.example
└── README.md
```

---

## Local Development Setup

### 1. Backend Setup (Django)

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
python manage.py migrate
python manage.py seed_estora
python manage.py runserver 8000
```

> **Note on Demonstration Accounts (`seed_estora`):**
> During local development (`seed_estora`), sample data is created with `is_demo_listing=True` and `is_verified=False`. You can override seeded passwords before running `seed_estora` via `ESTORA_SEED_ADMIN_PASSWORD` and `ESTORA_SEED_USER_PASSWORD` environment variables, or create a superuser directly with `python manage.py createsuperuser`.

### 2. Frontend Setup (Webpack 5)

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

The Webpack dev server runs at `http://127.0.0.1:3000` and proxies `/api` and `/media` to `http://127.0.0.1:8000`.

---

## Testing & Verification Commands

```powershell
# Backend system check & API tests
cd backend
python manage.py check
pytest -v

# Frontend production Webpack 5 build
cd frontend
npm run build
```

---

## Key API Endpoints

Inspect live JSON API catalog at `GET /api/docs/`.

- **Auth**: `POST /api/auth/register/`, `POST /api/auth/login/`, `POST /api/auth/refresh/`, `POST /api/auth/logout/`, `GET|PATCH /api/auth/profile/`, `POST /api/auth/change-password/`
- **Properties**: `GET|POST /api/properties/`, `GET|PUT|PATCH|DELETE /api/properties/<id_or_slug>/`, `GET|POST /api/properties/<id>/images/`, `PATCH|DELETE /api/properties/<id>/images/<img_id>/`
- **Discovery Taxonomies**: `GET|POST /api/locations/`, `GET|POST /api/categories/`, `GET|POST /api/amenities/`, `GET|POST /api/agents/`
- **Client Portal**: `GET|POST /api/saved-properties/`, `DELETE /api/saved-properties/<id>/`, `GET|POST /api/recently-viewed/`
- **Enquiries**: `GET|POST /api/enquiries/`, `PATCH /api/enquiries/<id>/`
- **Admin Studio**: `GET /api/admin/analytics/`, `GET /api/admin/customers/`, `GET|PATCH /api/admin/customers/<id>/`, `GET /api/admin/enquiries/`, `PATCH /api/admin/enquiries/<id>/`

---

## Deployment Security Checklist

1. Set `DJANGO_DEBUG=False` and generate a cryptographically strong `DJANGO_SECRET_KEY`.
2. Configure `DJANGO_ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, and `CSRF_TRUSTED_ORIGINS` strictly to your production domain(s).
3. Switch `DB_ENGINE=mysql` with dedicated least-privilege credentials or configure `STORAGE_BACKEND=cloudinary` / `s3` for durable media hosting.
4. Serve the production Webpack bundle (`frontend/dist`) behind HTTPS/TLS (Nginx, Cloudflare, or S3+CDN) and run Django with `gunicorn config.wsgi:application`.
5. Never embed admin passwords or storage keys in client-side JavaScript bundles.
