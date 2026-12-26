"""File upload and domain validators for ESTORA."""
import os
from io import BytesIO
from django.core.exceptions import ValidationError
from PIL import Image, UnidentifiedImageError


ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB


def validate_image_file(file_obj):
    """
    Validate uploaded image extension, size, and actual image header integrity via Pillow.
    Prevents spoofed executable or oversized uploads.
    """
    if not file_obj:
        return

    ext = os.path.splitext(getattr(file_obj, "name", ""))[1].lower()
    if ext not in ALLOWED_IMAGE_EXTENSIONS:
        raise ValidationError(
            f"Unsupported image format '{ext}'. Allowed extensions: {', '.join(sorted(ALLOWED_IMAGE_EXTENSIONS))}."
        )

    size = getattr(file_obj, "size", 0)
    if size > MAX_IMAGE_SIZE_BYTES:
        raise ValidationError("Image file exceeds the 5 MB upload limit.")

    try:
        pos = file_obj.tell()
    except Exception:
        pos = 0

    try:
        content = file_obj.read()
        img = Image.open(BytesIO(content))
        img.verify()
    except (UnidentifiedImageError, OSError, ValueError) as exc:
        raise ValidationError("Uploaded file is not a valid image.") from exc
    finally:
        try:
            file_obj.seek(pos)
        except Exception:
            pass
