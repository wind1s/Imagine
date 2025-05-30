"""URL configurations for the image app."""

from django.urls import path

from .views import ImageDetailView, ImageListView, ImageUploadView

urlpatterns = [
    path("", ImageUploadView.as_view(), name="image-upload"),
    path("<uuid:pk>/", ImageDetailView.as_view(), name="image-detail"),
    path("list/", ImageListView.as_view(), name="image-list"),
]
