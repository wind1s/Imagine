"""API views for image handling in the application."""

import logging
import os

from app.permissions import IsAdminOrOwnerOrHasPermission
from app.utils import is_admin
from django.db.models import Q
from django.http import Http404, HttpResponse
from django.utils.encoding import smart_str
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response

from .models import Image
from .serializers import (
    ImageSerializer,
    ImageUpdateSerializer,
    ImageUploadSerializer,
)

logger = logging.getLogger(__name__)


class ImageViewSet(viewsets.ModelViewSet):
    """A viewset for handling image objects in the application.

    This viewset provides CRUD operations for the Image model along with
    proper permissions and file handling functionalities.
    """

    permission_classes = [IsAdminOrOwnerOrHasPermission]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        """Return the queryset of images accessible by the request user."""
        # Admin users see everything
        if is_admin(self.request):
            return Image.objects.all()

        user = self.request.user

        # Check if user wants only owned images
        owned_only = (
            self.request.query_params.get("owned_only", "false").lower() == "true"
        )

        if owned_only:
            return Image.objects.filter(owner=user)

        # Regular logic for all accessible images
        owned_images = Q(owner=user)
        shared_images = Q(permissions__user=user) & ~Q(visibility="private")
        query = owned_images | shared_images

        return Image.objects.filter(query).distinct()

    def get_serializer_class(self):
        """Return the serializer class based on the current action."""
        if self.action == "create":
            return ImageUploadSerializer

        elif self.action in ["update", "partial_update"]:
            return ImageUpdateSerializer

        return ImageSerializer

    def perform_create(self, serializer):
        """Save a new image instance and associate it with the current user."""
        serializer.is_valid(raise_exception=True)
        serializer.save(owner=self.request.user)

    def destroy(self, request, *args, **kwargs):
        """Override destroy to check proper permissions and remove file from filesystem."""
        image = self.get_object()

        # Remove the image file from the file system
        file_path = image.image.path
        if os.path.exists(file_path):
            try:
                os.remove(file_path)
                logger.debug(f"Successfully removed file: {file_path}")
            except OSError as e:
                logger.error(f"Error removing file {file_path}: {e}")
                # Continue with database deletion even if file removal fails

        # Delete the database record
        image.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=["get"])
    def file(self, request, pk=None):
        """Serve the actual image file with permission checking using protected media."""
        try:
            image = Image.objects.get(pk=pk)
        except Image.DoesNotExist:
            raise Http404("Image not found") from None

        # Log the request for debugging
        logger.debug(f"Request for protected media file: {image.image.path} (ID: {pk})")

        # Check if the file exists on disk
        full_image_path = image.image.path
        if not os.path.exists(full_image_path):
            raise Http404("Image file does not exist")

        # Build X-Accel-Redirect path (important: matches nginx config)
        internal_path = f"/nginx-media/{image.image.name}"

        # Prepare response and send X-Accel-Redirect header to nginx
        response = HttpResponse()
        response["Content-Type"] = ""  # Let nginx detect it
        response["X-Accel-Redirect"] = smart_str(internal_path)
        response["Content-Disposition"] = f'inline; filename="{image.name or "image"}"'
        return response

    def _user_has_image_access(self, user, image):
        """Check if user has access to the image through various permission paths."""
        # Admin always has access
        if user.is_staff:
            return True

        # User owns the image
        if image.owner == user:
            return True

        # Image is public
        if image.visibility == "public":
            return True

        # Image is shared AND user has direct permission
        if (
            image.visibility == "shared"
            and image.permissions.filter(user=user).exists()
        ):
            return True

        # Check album-based access
        accessible_albums = image.albums.filter(
            Q(owner=user)  # User owns the album
            | Q(visibility="public")  # Album is public
            | Q(
                visibility="shared", permissions__user=user
            )  # Album is shared with user
        )

        return accessible_albums.exists()
