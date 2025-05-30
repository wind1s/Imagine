"""Module for image view endpoints."""

import os

from rest_framework import status
from rest_framework.generics import GenericAPIView
from rest_framework.mixins import ListModelMixin
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.response import Response

from .models import UploadedImage
from .serializers import UploadedImageSerializer


class ImageListView(ListModelMixin, GenericAPIView):
    """Retrieve a list of images."""

    queryset = UploadedImage.objects.all()
    serializer_class = UploadedImageSerializer

    def get(self, request, *args, **kwargs):
        """Retrieve a list of images."""
        return self.list(request, *args, **kwargs)


class ImageUploadView(GenericAPIView):
    """Handles image upload requests."""

    serializer_class = UploadedImageSerializer
    parser_classes = [MultiPartParser, FormParser]
    # permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        """Handle image upload requests."""
        serializer = self.get_serializer(
            data=request.data, context={"request": request}
        )
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ImageDetailView(GenericAPIView):
    """View for retrieving, updating and deleting an image."""

    serializer_class = UploadedImageSerializer
    # permission_classes = [IsAuthenticated]

    def get_object(self, pk):
        """Retrieve an UploadedImage object by its primary key."""
        return UploadedImage.objects.get(pk=pk)

    def get(self, request, pk, *args, **kwargs):
        """Retrieve and return the details of the uploaded image."""
        image = self.get_object(pk)
        serializer = self.get_serializer(image, context={"request": request})
        return Response(serializer.data)

    def delete(self, request, pk, *args, **kwargs):
        """Delete an image instance and its associated file."""
        image = self.get_object(pk)
        # Remove the image file from the file system.
        file_path = image.image.path  # adjust the attribute if needed.
        if os.path.exists(file_path):
            os.remove(file_path)
        image.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
