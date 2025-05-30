"""Utility functions for the API application."""

from rest_framework.views import exception_handler


def api_exception_handler(exc, context=None):
    """Handle exceptions for Auth0 integration."""
    response = exception_handler(exc, context=context)
    if response.status_code == 403:
        response.data = {
            "error": "insufficient_permissions",
            "error_description": response.data.get("detail", "API Error"),
            "message": "Permission denied",
        }
    elif response and isinstance(response.data, dict):
        response.data = {"message": response.data.get("detail", "API Error")}
    else:
        response.data = {"message": "API Error"}

    return response
