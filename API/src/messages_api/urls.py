"""URLs for the messages API."""

from django.urls import path

from .views import AdminMessageApiView, ProtectedMessageApiView, PublicMessageApiView

urlpatterns = [
    path("public", PublicMessageApiView.as_view(), name="public-message"),
    path("protected", ProtectedMessageApiView.as_view(), name="protected-message"),
    path("administrator", AdminMessageApiView.as_view(), name="admin-message"),
]
