"""API views for imaalbumge handling in the application."""

from app.permissions import IsAdminOrOwnerOrHasPermission
from app.utils import imagine_object_query, is_admin
from django.conf import settings
from image.serializers import ImageSerializer
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Album
from .serializers import (
    AlbumSerializer,
    AlbumUpdateSerializer,
)


class AlbumViewSet(viewsets.ModelViewSet):
    """Viewset for managing albums in the application."""

    serializer_class = AlbumSerializer
    permission_classes = [IsAdminOrOwnerOrHasPermission]

    def get_queryset(self):
        """Return the queryset of albums accessible by the user."""
        base_queryset = Album.objects.exclude(name=settings.ALL_IMAGES_NAME)

        # Admin users see everything except the excluded album
        if is_admin(self.request):
            return base_queryset

        user = self.request.user

        return imagine_object_query(base_queryset, user)

    def get_serializer_class(self):
        """Return the serializer class based on the view's action."""
        if self.action in ["partial_update"]:
            return AlbumUpdateSerializer
        return AlbumSerializer

    def perform_create(self, serializer):
        """Save the album instance with the current authenticated user as the owner."""
        serializer.save(owner=self.request.user)

    @action(detail=True, methods=["get"])
    def images(self, request, pk=None):
        """Get all images in this album."""
        album = self.get_object()

        user = self.request.user

        images = imagine_object_query(album.images, user)

        # Apply limit if provided as a query parameter
        limit_param = request.query_params.get("limit")
        if limit_param is not None:
            try:
                limit = int(limit_param)
                if limit > 0:
                    images = images[:limit]
            except ValueError:
                pass

        serializer = ImageSerializer(
            images, many=True, context={"request": request}, fields=["id"]
        )
        return Response(serializer.data)
