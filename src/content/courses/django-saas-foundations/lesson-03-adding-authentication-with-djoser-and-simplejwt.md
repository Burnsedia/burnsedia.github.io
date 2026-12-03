---
title: "Lesson 3: Adding Authentication with Djoser and SimpleJWT"
tags: ["authentication", "jwt", "django", "djoser", "security"]
description: "Set up Django REST authentication with Djoser and SimpleJWT, including email login via a custom User model, activation emails, password resets, and refresh token blacklisting on logout."
seoTitle: "Django Auth with Djoser and SimpleJWT (Lesson 3)"
seoDescription: "Configure Django REST Framework authentication with Djoser and SimpleJWT, custom email user model, account activation, and token blacklist logout."
pubDate: "Oct 12 2025"
lesson: 3
heroImage: "/CyberPunkLogo2.jpg"
faq:
  - question: "Should I use Djoser with SimpleJWT for Django API auth?"
    answer: "Yes. Djoser wires up registration, account activation, and password reset endpoints on top of Django's auth system, while SimpleJWT handles access and refresh tokens."
  - question: "Can I use email instead of username with Djoser?"
    answer: "Yes. Subclass AbstractUser with username set to None, add a custom BaseUserManager that creates users by email, set USERNAME_FIELD to email, and point DJOSER's LOGIN_FIELD to email."
  - question: "How should logout work with JWT in Django?"
    answer: "Enable rest_framework_simplejwt.token_blacklist, run migrations, and mount a blacklist endpoint so logout invalidates the refresh token and stops future refresh requests."
---

Once your Django REST API serves real data, you need authentication that works cleanly with web SPAs, mobile apps, and CLI clients. In my client projects and SaaS builds, I pair Djoser with SimpleJWT. SimpleJWT handles short-lived access tokens and refresh tokens, and Djoser gives you registration, profile, activation, and password reset endpoints without writing that boilerplate by hand.

This lesson builds on [Lesson 2: Building a REST API with Django and DRF](/courses/django-saas-foundations/lesson-02-building-a-rest-api-with-django-and-drf/). By the end, you will have JWT login and refresh, an email-based custom `User` model, email activation and password reset flows, and refresh token blacklisting on logout.

## Install dependencies

Install Django REST Framework, Djoser, and SimpleJWT in your virtual environment:

```bash
pip install djangorestframework djoser djangorestframework-simplejwt
```

You do not need an extra package to inspect activation or password reset emails locally. Django's built-in console email backend prints outgoing messages straight to your terminal.

## Core settings and URLs

Add the packages to `INSTALLED_APPS`, configure DRF to authenticate with JWTs, and set your SimpleJWT and Djoser defaults in `core/settings.py`:

```python
from datetime import timedelta

INSTALLED_APPS = [
    # Django core
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",

    # Third-party
    "rest_framework",
    "djoser",
    "rest_framework_simplejwt",
    "rest_framework_simplejwt.token_blacklist",
]

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework_simplejwt.authentication.JWTAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.IsAuthenticated",
    ],
}

SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=60),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=7),
    "ROTATE_REFRESH_TOKENS": True,
    "BLACKLIST_AFTER_ROTATION": True,
    "AUTH_HEADER_TYPES": ("Bearer",),
}

DJOSER = {
    "TOKEN_MODEL": None,
}
```

A few details matter here:

- Setting `TOKEN_MODEL` to `None` tells Djoser not to look for `rest_framework.authtoken`. Without that line, endpoints like password reset or account deletion fail when `rest_framework.authtoken` is not installed.
- `ROTATE_REFRESH_TOKENS` issues a fresh refresh token every time a client hits the refresh endpoint, and `BLACKLIST_AFTER_ROTATION` invalidates the old one so it cannot be replayed.
- `rest_framework_simplejwt.token_blacklist` stores outstanding and blacklisted tokens in your database, so you will need to run `python manage.py migrate` before testing refresh rotation or logout.
- Setting `DEFAULT_PERMISSION_CLASSES` to `IsAuthenticated` locks down your own API views by default. Djoser and SimpleJWT override permissions on their public endpoints (registration, login, refresh, activation, and password reset), so those still work without a token.

Next, wire Djoser's base and JWT URLs in your project `urls.py`:

```python
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("djoser.urls")),
    path("api/auth/", include("djoser.urls.jwt")),
]
```

Those two `include()` lines expose:

- `POST /api/auth/jwt/create/` for login
- `POST /api/auth/jwt/refresh/` for refreshing an expired access token
- `POST /api/auth/jwt/verify/` for checking whether a token is valid
- `POST /api/auth/users/` for registration
- `GET /api/auth/users/me/` for reading the signed-in user's profile
- Account activation and password reset endpoints (configured below)

## Use email as the login field with a custom User model

Most SaaS apps log users in by email, not username. If you are starting a fresh project, set up a custom `User` model before running your first migration. Swapping `AUTH_USER_MODEL` after tables already exist is painful, so follow Django's official migration guide if you are retrofitting an existing database.

Create a `users` app:

```bash
python manage.py startapp users
```

When you remove the `username` field from `AbstractUser`, Django's default `UserManager` breaks because its `create_user` and `create_superuser` methods require `username` as the first positional argument. Both `createsuperuser` and Djoser registration will throw a `TypeError` unless you provide a custom `BaseUserManager`.

Add both the manager and model in `users/models.py`:

```python
from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.db import models


class UserManager(BaseUserManager):
    use_in_migrations = True

    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("An email address is required.")
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_active", True)

        if extra_fields.get("is_staff") is not True:
            raise ValueError("Superuser must have is_staff=True.")
        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Superuser must have is_superuser=True.")

        return self.create_user(email, password, **extra_fields)


class User(AbstractUser):
    username = None
    email = models.EmailField(unique=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []

    objects = UserManager()

    def __str__(self):
        return self.email
```

Register the `users` app and point Django to the new model in `settings.py`:

```python
INSTALLED_APPS += ["users"]
AUTH_USER_MODEL = "users.User"
```

If you plan to manage users inside Django Admin, note that Django's default `UserAdmin` expects a `username` field in its `ordering`, `fieldsets`, `add_fieldsets`, and forms, so you will need to customize `UserAdmin` and its creation/change forms in `users/admin.py` to reference `email` instead.

Create and apply migrations (this also creates the SimpleJWT token blacklist tables):

```bash
python manage.py makemigrations
python manage.py migrate
```

## Configure Djoser for email login and verification

Expand your `DJOSER` dictionary in `settings.py` to turn on email login, password retype validation, account activation, and confirmation emails:

```python
DJOSER = {
    "TOKEN_MODEL": None,
    "LOGIN_FIELD": "email",
    "USER_ID_FIELD": "id",
    "USER_CREATE_PASSWORD_RETYPE": True,
    "SEND_ACTIVATION_EMAIL": True,
    "SEND_CONFIRMATION_EMAIL": True,            # sent after registration/activation
    "PASSWORD_CHANGED_EMAIL_CONFIRMATION": True, # sent after password change or reset
    "PASSWORD_RESET_CONFIRM_URL": "reset-password/{uid}/{token}",
    "ACTIVATION_URL": "activate/{uid}/{token}",
    # Optional: override only if you add custom fields to your serializers
    "SERIALIZERS": {
        "user_create_password_retype": "djoser.serializers.UserCreatePasswordRetypeSerializer",
        "user": "djoser.serializers.UserSerializer",
        "current_user": "djoser.serializers.UserSerializer",
    },
}
```

When `USER_CREATE_PASSWORD_RETYPE` is `True`, Djoser reads `user_create_password_retype` from `SERIALIZERS`, not `user_create`. You can omit the `SERIALIZERS` dictionary altogether if you are keeping Djoser's defaults, and add it later if you subclass a serializer to expose extra profile fields.

Configure your email backend in `settings.py` so local development prints links to stdout while production reads SMTP settings from environment variables:

```python
import os

DEBUG = os.environ.get("DEBUG", "True").lower() == "true"

DEFAULT_FROM_EMAIL = os.environ.get("DEFAULT_FROM_EMAIL", "noreply@example.com")

if DEBUG:
    EMAIL_BACKEND = "django.core.mail.backends.console.EmailBackend"
else:
    EMAIL_BACKEND = "django.core.mail.backends.smtp.EmailBackend"
    EMAIL_HOST = os.environ.get("EMAIL_HOST", "")
    EMAIL_PORT = int(os.environ.get("EMAIL_PORT", "587"))
    EMAIL_HOST_USER = os.environ.get("EMAIL_HOST_USER", "")
    EMAIL_HOST_PASSWORD = os.environ.get("EMAIL_HOST_PASSWORD", "")
    EMAIL_USE_TLS = os.environ.get("EMAIL_USE_TLS", "True").lower() == "true"
```

## Add refresh token blacklisting for logout

`djoser.urls.jwt` only mounts `jwt/create/`, `jwt/refresh/`, and `jwt/verify/`. It does not ship a logout endpoint. Because `rest_framework_simplejwt.token_blacklist` is installed and migrated, you have two ways to wire up `POST /api/auth/jwt/logout/`.

### Option A: Use SimpleJWT's built-in TokenBlacklistView

The fastest path is mounting `TokenBlacklistView` directly in `urls.py`. It validates the refresh token, adds it to the blacklist table, and returns `200 OK`, even if the client's short-lived access token has already expired:

```python
from django.contrib import admin
from django.urls import include, path
from rest_framework_simplejwt.views import TokenBlacklistView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("djoser.urls")),
    path("api/auth/", include("djoser.urls.jwt")),
    path("api/auth/jwt/logout/", TokenBlacklistView.as_view(), name="jwt-logout"),
]
```

### Option B: Write a custom LogoutView

If you want logout to require a valid access token or run extra cleanup logic, put a view in `users/views.py` (do not create an app named `auth`, because that collides with `django.contrib.auth`):

```python
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken, TokenError


class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        refresh = request.data.get("refresh")
        if not refresh:
            return Response(
                {"detail": "Refresh token required."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            token = RefreshToken(refresh)
            token.blacklist()
        except TokenError:
            return Response(
                {"detail": "Invalid or expired token."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return Response(status=status.HTTP_205_RESET_CONTENT)
```

Then point `urls.py` at `LogoutView`:

```python
from django.contrib import admin
from django.urls import include, path
from users.views import LogoutView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("djoser.urls")),
    path("api/auth/", include("djoser.urls.jwt")),
    path("api/auth/jwt/logout/", LogoutView.as_view(), name="jwt-logout"),
]
```

Either option exposes `POST /api/auth/jwt/logout/`, which matches the Vue client we build in the next lesson.

## Test the full auth flow

Start the dev server with `python manage.py runserver` and walk through the endpoints using `curl`, HTTPie, or Postman.

### Register

```http
POST /api/auth/users/
Content-Type: application/json

{
  "email": "dev@example.com",
  "password": "SuperStrongPassword123",
  "re_password": "SuperStrongPassword123"
}
```

### Activate the account

With `SEND_ACTIVATION_EMAIL` enabled, the new user is created with `is_active=False` and cannot log in yet. Check your Django terminal output for the emailed `ACTIVATION_URL` containing `uid` and `token`. In production, your frontend route reads those two URL parameters and posts them to Djoser's activation endpoint (`GET` is not allowed):

```http
POST /api/auth/users/activation/
Content-Type: application/json

{
  "uid": "<uid_from_email>",
  "token": "<token_from_email>"
}
```

A successful activation returns `204 No Content`.

### Log in

```http
POST /api/auth/jwt/create/
Content-Type: application/json

{
  "email": "dev@example.com",
  "password": "SuperStrongPassword123"
}
```

Response:

```json
{
  "refresh": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "access": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

Attach the access token to authenticated requests:

```http
Authorization: Bearer <access_token>
```

### Refresh tokens

```http
POST /api/auth/jwt/refresh/
Content-Type: application/json

{
  "refresh": "<refresh_token>"
}
```

Because `ROTATE_REFRESH_TOKENS` is `True`, the response contains both a new `access` token and a new `refresh` token. Store the new refresh token on the client, because the previous one is now blacklisted.

### Log out

Send the current refresh token to blacklist it, then delete both tokens on the client:

```http
POST /api/auth/jwt/logout/
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "refresh": "<refresh_token>"
}
```

If you used Option A (`TokenBlacklistView`), the `Authorization` header is optional; if you used Option B (`LogoutView`), it is required.

## Override permissions on public views

Because `DEFAULT_PERMISSION_CLASSES` is `IsAuthenticated`, every viewset requires a valid JWT unless you opt it out. To make the `QuoteViewSet` from Lesson 2 public, set `permission_classes = [AllowAny]`:

```python
from rest_framework.permissions import AllowAny
from rest_framework.viewsets import ModelViewSet
from .models import Quote
from .serializers import QuoteSerializer


class QuoteViewSet(ModelViewSet):
    queryset = Quote.objects.all().order_by("-created_at")
    serializer_class = QuoteSerializer
    permission_classes = [AllowAny]
```

## Production secrets on Fly.io

Before deploying to Fly.io, stage your secrets in one command so Fly does not trigger a separate restart for every variable:

```bash
fly secrets set --stage \
  DJANGO_SECRET_KEY='replace-with-a-long-random-secret' \
  DEBUG='False' \
  DEFAULT_FROM_EMAIL='noreply@example.com' \
  EMAIL_HOST='smtp.sendgrid.net' \
  EMAIL_HOST_USER='apikey' \
  EMAIL_HOST_PASSWORD='your_sendgrid_api_key' \
  EMAIL_PORT='587' \
  EMAIL_USE_TLS='True'
```

Then deploy once to apply the staged secrets and updated code together:

```bash
fly deploy
```

## Troubleshooting

- Getting `401 Unauthorized` on protected routes usually means the `Authorization: Bearer <access_token>` header is missing, the prefix does not match `AUTH_HEADER_TYPES`, or the access token expired.
- An inactive account error right after registration means the user has not activated yet. Check your console output for the activation email and send `POST /api/auth/users/activation/` with `uid` and `token`.
- A `TypeError` about a missing `username` argument during `createsuperuser` or registration means Django is still using the default `UserManager`. Confirm `objects = UserManager()` is set on your `User` model and `AUTH_USER_MODEL = "users.User"` is in `settings.py`.
- Migration errors after adding a custom `User` model usually happen on an existing database that already ran initial auth migrations. Reset your local dev database or follow Django's guide for swapping user models mid-project.
- Missing table errors on logout or refresh rotation mean the blacklist migrations have not run. Verify `rest_framework_simplejwt.token_blacklist` is in `INSTALLED_APPS` and run `python manage.py migrate`.

## Next steps

You now have token authentication, an email-first custom user model, account activation, password resets, and refresh token blacklisting ready for any frontend. In [Lesson 4: Connecting Django and Vue.js](/courses/django-saas-foundations/lesson-04-connecting-django-and-vuejs/), we wire this auth flow into a Vue 3 app with CORS, Pinia, and automatic token refresh.

*Written by Bailey Burnsed, Senior Software Engineer and Founder of BaileyBurnsed.dev*
