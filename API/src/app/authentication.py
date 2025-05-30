"""Custom JWT authentication for Auth0 integration in Django REST Framework."""

import logging

from django.contrib.auth import get_user_model
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.exceptions import InvalidToken, TokenError

logger = logging.getLogger(__name__)
User = get_user_model()


class Auth0JWTAuthentication(JWTAuthentication):
    """Custom JWT authentication class for Auth0 integration.

    This class overrides methods to extract user information from Auth0 JWT tokens,
    creating or retrieving Django user instances based on Auth0 claims.
    """

    def get_user(self, validated_token):
        """Override to get user from Auth0 token claims."""
        try:
            # Debug: Log the token payload
            logger.debug(f"Token payload: {validated_token.payload}")

            # TODO: split on | and keep only the second part. This anonymizes which social login the user has used.
            auth0_user_id = validated_token.payload.get("sub")
            nickname = validated_token.payload.get("nickname", "")

            if not auth0_user_id:
                logger.warning("No 'sub' claim found in token")
                raise InvalidToken("Token contained no user identification")

            # Get or create user
            user, created = User.objects.get_or_create(
                username=auth0_user_id,
                defaults={
                    "first_name": nickname,
                },
            )

            logger.debug(
                f"User {'created' if created else 'retrieved'}: {user.username}"
            )

            # Update user info if it exists but info has changed
            if not created and nickname and user.nickname != nickname:
                user.first_name = nickname
                user.save()

            return user

        except Exception as e:
            logger.error(f"Error getting user from token: {e}")
            raise InvalidToken(
                f"Token contained no recognizable user identification: {e}"
            ) from e

    def authenticate(self, request):
        """Override to handle Auth0 tokens."""
        try:
            header = self.get_header(request)
            if header is None:
                return None

            raw_token = self.get_raw_token(header)
            if raw_token is None:
                return None

            validated_token = self.get_validated_token(raw_token)
            user = self.get_user(validated_token)

            logger.debug(f"Authentication successful for user: {user.username}")
            return (user, validated_token)

        except TokenError as e:
            logger.error(f"Token error: {e}")
            raise
        except Exception as e:
            logger.error(f"Authentication error: {e}")
            raise
