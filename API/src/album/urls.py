"""URL configuration for the album API."""

from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register(r"albums", views.AlbumViewSet, basename="album")

urlpatterns = [
    path("", include(router.urls)),
]
