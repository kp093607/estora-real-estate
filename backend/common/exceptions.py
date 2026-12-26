"""Structured exception formatting for ESTORA APIs."""
from rest_framework.views import exception_handler


def estora_exception_handler(exc, context):
    """Wrap DRF exceptions with consistent error structure."""
    response = exception_handler(exc, context)
    if response is None:
        return None

    detail = response.data
    message = "Request could not be completed."
    if isinstance(detail, dict):
        if "detail" in detail:
            message = str(detail["detail"])
        else:
            first_key = next(iter(detail), None)
            if first_key:
                first_val = detail[first_key]
                if isinstance(first_val, list) and first_val:
                    message = f"{first_key}: {first_val[0]}"
                else:
                    message = f"{first_key}: {first_val}"
    elif isinstance(detail, list) and detail:
        message = str(detail[0])

    response.data = {
        "error": True,
        "status_code": response.status_code,
        "message": message,
        "details": detail,
    }
    return response
