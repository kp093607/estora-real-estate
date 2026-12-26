"""Storage configuration inspection helper for ESTORA."""
from django.conf import settings


def get_storage_status():
    """Return active non-secret storage configuration status for admin settings."""
    backend = getattr(settings, "STORAGE_BACKEND", "local")
    return {
        "backend": backend,
        "media_url": settings.MEDIA_URL,
        "is_cloud_configured": backend in ("cloudinary", "s3"),
        "max_upload_mb": 5,
    }
