"""Module representing Django models for handling albums."""

from app.permissions import get_object_permission
from app.serializers import UserSerializer
from django.contrib.auth.models import User
from django.db import transaction
from image.models import Image, ImagePermission
from rest_framework import status
from rest_framework.response import Response
from rest_framework.serializers import (
    CharField,
    ModelSerializer,
    SerializerMethodField,
    ValidationError,
)

from .models import Album, AlbumPermission


class AlbumPermissionSerializer(ModelSerializer):
    """Serializer for handling AlbumPermission instances."""

    user = UserSerializer(read_only=True)
    username = CharField(write_only=True)

    class Meta:
        """Meta class for AlbumPermissionSerializer."""

        model = AlbumPermission
        fields = ["id", "user", "username", "permission"]

    def validate_username(self, value):
        """Validate that the username exists."""
        try:
            User.objects.get(username=value)
        except User.DoesNotExist:
            raise ValidationError(
                f"User with username '{value}' does not exist."
            ) from None
        return value

    def create(self, validated_data):
        """Override create to handle username lookup."""
        username = validated_data.pop("username")
        user = User.objects.get(username=username)
        validated_data["user"] = user
        return super().create(validated_data)


class AlbumSerializer(ModelSerializer):
    """Serializer for representing Album instances with associated permissions and metadata."""

    owner = UserSerializer(read_only=True)
    permissions = AlbumPermissionSerializer(many=True, read_only=True)
    user_permission = SerializerMethodField()
    image_count = SerializerMethodField()

    class Meta:
        """Meta class for AlbumSerializer."""

        model = Album
        fields = [
            "id",
            "name",
            "owner",
            "visibility",
            "permissions",
            "user_permission",
            "image_count",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "owner", "created_at", "updated_at"]
        extra_kwargs = {"visibility": {"required": False}}

    def get_user_permission(self, obj):
        """Return current user's permission level for this album."""
        request = self.context["request"]

        return get_object_permission(request, obj)

    def get_image_count(self, obj):
        """Return the number of images in this album."""
        return obj.images.count()


class AlbumUpdateSerializer(ModelSerializer):
    """Serializer for updating field of images."""

    permissions = AlbumPermissionSerializer(many=True, required=False)

    class Meta:
        """Meta information for AlbumUpdateSerializer."""

        model = Album
        fields = ["name", "visibility", "permissions"]

    def update(self, instance, validated_data):
        """Update an album instance using the validated data."""
        permissions_data = validated_data.pop("permissions", None)

        # Check if visibility is being updated
        new_visibility = validated_data.get("visibility")
        visibility_changed = (
            new_visibility is not None and new_visibility != instance.visibility
        )

        # Update simple fields like name and visibility
        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        instance.save()

        # If visibility changed, update all images in the album
        if visibility_changed:
            self._sync_image_visibility(instance, new_visibility)

        if permissions_data is not None:
            self._merge_permissions(instance, permissions_data)

        return Response(status=status.HTTP_200_OK)

    def _sync_image_visibility(self, album, new_visibility):
        """Update visibility of all images in the album to match album visibility."""
        with transaction.atomic():
            # Update all images in this album to have the same visibility
            album.images.update(visibility=new_visibility)

            # Log the update for debugging
            updated_count = album.images.count()
            if updated_count > 0:
                print(
                    f"Updated visibility of {updated_count} images in album '{album.name}' to '{new_visibility}'"
                )

    def _merge_permissions(self, album, patch_permissions):
        """Partial update permissions (used for PATCH)."""
        with transaction.atomic():
            # When permissions are being updated, change visibility to shared
            # (unless it's already public)
            if patch_permissions and album.visibility != "public":
                album.visibility = "shared"
                album.save()
                # Sync image visibility to match album
                self._sync_image_visibility(album, "shared")

            self._apply_permissions(album, patch_permissions)

    def _apply_permissions(self, album, permissions_data):
        """Create or update permissions, prevent assigning to owner."""
        owner_username = album.owner.username
        existing_album_perms = {
            perm.user.username: perm for perm in album.permissions.all()
        }

        # Get all images in the album once for efficiency
        album_images = Image.objects.filter(albums=album)

        for perm_data in permissions_data:
            username = perm_data["username"]
            permission_level = perm_data["permission"]

            if username == owner_username:
                raise ValidationError("Cannot assign permission to the image owner.")

            user = User.objects.get(username=username)

            # Update/Create album permission
            if username in existing_album_perms:
                perm = existing_album_perms[username]
                if perm.permission != permission_level:
                    perm.permission = permission_level
                    perm.save()
            else:
                AlbumPermission.objects.create(
                    album=album, user=user, permission=permission_level
                )

            # Sync image permissions and visibility
            self._sync_image_permissions_and_visibility(
                album, album_images, user, permission_level
            )

    def _sync_image_permissions_and_visibility(
        self, album, album_images, user, permission_level
    ):
        """Update image permissions and visibility to match album settings."""
        # Update all images in this album to have the same visibility as the album
        album_images.update(visibility=album.visibility)

        # Get all existing image permissions for this user in this album
        existing_image_perms = ImagePermission.objects.filter(
            image__albums=album, user=user
        )

        # Update existing permissions
        existing_image_perms.update(permission=permission_level)

        # Get images that don't have permissions for this user yet
        images_with_perms = existing_image_perms.values_list("image_id", flat=True)
        images_without_perms = album_images.exclude(id__in=images_with_perms)

        # Bulk create new permissions
        new_permissions = [
            ImagePermission(image=image, user=user, permission=permission_level)
            for image in images_without_perms
        ]

        if new_permissions:
            ImagePermission.objects.bulk_create(new_permissions)
