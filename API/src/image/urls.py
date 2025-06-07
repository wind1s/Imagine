"""URLs configuration for the image API."""

from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register(r"images", views.ImageViewSet, basename="image")

urlpatterns = [
    path("", include(router.urls)),
]
