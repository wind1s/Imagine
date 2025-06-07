"""API views for imaalbumge handling in the application."""

from app.permissions import IsAdminOrOwnerOrHasPermission
from app.utils import is_admin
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
        # Admin users see everything
        if is_admin(self.request):
            return Album.objects.all()

        user = self.request.user

        # 1. All albums the user owns (any visibility)
        owned_albums = Q(owner=user)

        # 2. Shared albums: user has permission AND visibility is "shared"
        shared_albums = Q(permissions__user=user, visibility="shared")

        # Combine both
        query = owned_albums | shared_albums

        return Album.objects.filter(query).distinct()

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

        # If the image is in an album, all users who have access to that album can see it.
        images = album.images.all()

        # user = request.user
        ## Now get images based on user's image permissions
        # if is_owner_or_admin(request, album):
        #    images = album.images.all()
        # else:
        #    # Regular users see images they own or have permissions to, or public images
        #    images = album.images.filter(
        #        Q(owner=user) | Q(permissions__user=user) | Q(visibility="public")
        #    ).distinct()

        serializer = ImageSerializer(images, many=True, context={"request": request})
        return Response(serializer.data)
