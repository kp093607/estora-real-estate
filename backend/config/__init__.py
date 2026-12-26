from __future__ import annotations

import os

if os.environ.get("USE_CELERY", "False").lower() == "true":
    from .celery import app as celery_app

    __all__ = ("celery_app",)
