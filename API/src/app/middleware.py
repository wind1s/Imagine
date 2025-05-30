"""Middleware module for authenticating requests and managing security headers using Auth0.

This module provides middleware to add security-related headers to the response.
"""

from django.utils.cache import add_never_cache_headers


class Auth0Middleware:
    """Middleware for authenticating requests using Auth0."""

    def __init__(self, get_response):
        """Initialize Auth0Middleware with the get_response callable."""
        self.get_response = get_response

    def __call__(self, request):
        """Process the request and add security headers to the response."""
        response = self.get_response(request)
        response["Expires"] = 0
        add_never_cache_headers(response)
        response["X-XSS-Protection"] = 0
        return response
