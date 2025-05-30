"""Views for handling protected media file requests in the API."""

import logging
import os

from django.http import HttpResponse
from django.utils.encoding import smart_str
from image.models import UploadedImage
from rest_framework.exceptions import NotFound
from rest_framework.views import APIView

logger = logging.getLogger(__name__)


class ProtectedMediaView(APIView):
    """Intercept all media requests and protect them."""

    def get(self, request, id):
        """Handle GET requests to serve protected media files."""
        image_object = UploadedImage.objects.filter(id=id).first()
        if not image_object:
            raise NotFound("Image not found")

        full_image_path = image_object.image.path
        logger.debug(f"Request for protected media file: {full_image_path} (ID: {id})")

        if not os.path.exists(full_image_path):
            raise NotFound("Image file does not exist")

        # Build X-Accel-Redirect path (important: matches nginx config)
        internal_path = f"/nginx-media/{image_object.image.name}"

        # Prepare response and send X-Accel-Redirect header to nginx
        response = HttpResponse()
        response["Content-Type"] = ""  # Let nginx detect it
        response["X-Accel-Redirect"] = smart_str(internal_path)
        return response
