"""API views for imaalbumge handling in the application."""

from app.permissions import IsAdminOrOwnerOrHasPermission
from app.utils import is_admin
from django.conf import settings
from django.db.models import Q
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

        # 1. All albums the user owns (any visibility)
        owned_albums = Q(owner=user)

        # 2. Shared albums: user has permission AND visibility is "shared"
        shared_albums = Q(permissions__user=user, visibility="shared")

        # Combine both
        query = owned_albums | shared_albums

        return base_queryset.filter(query).distinct()

    def get_serializer_class(self):
        """Return the serializer class based on the view's action."""
        if self.action in ["update", "partial_update"]:
            return AlbumUpdateSerializer
        return AlbumSerializer

    def perform_create(self, serializer):
        """Save the album instance with the current authenticated user as the owner."""
        serializer.save(owner=self.request.user)

    @action(detail=True, methods=["get"])
    def images(self, request, pk=None):
        """Get all images in this album."""
        album = self.get_object()

        images = album.images.all()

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
