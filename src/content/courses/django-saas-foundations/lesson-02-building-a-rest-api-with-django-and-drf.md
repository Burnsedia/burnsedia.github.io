---
title: "Lesson 2: Building a REST API with Django and DRF"
description: "Build a JSON REST API with Django REST Framework using models, serializers, ViewSets, routers, pagination, filtering, and safe permission defaults."
seoTitle: "Build a REST API with Django and DRF (Step-by-Step)"
seoDescription: "Step-by-step Django REST Framework tutorial covering app setup, serializers, ModelViewSet, routers, pagination, django-filter, and deploying to Fly.io."
pubDate: "2025-10-24"
lesson: 2
tags: ["Django", "DRF", "REST API", "Python", "tutorial"]
heroImage: "/CyberPunkLogo2.jpg"
faq:
  - question: "What is Django REST Framework (DRF) used for?"
    answer: "Django REST Framework turns Django models into structured JSON REST APIs with built-in serialization, authentication, permissions, pagination, and ViewSets."
  - question: "Should I use ViewSets or APIView in Django REST Framework?"
    answer: "Use ModelViewSet with a DRF router for standard CRUD endpoints to cut down boilerplate, and drop down to APIView when you need custom non-model behavior."
  - question: "How do serializers work in DRF?"
    answer: "Serializers convert Django querysets and model instances into JSON responses and validate incoming JSON payloads before saving them to the database."
---

Once you have a Django project running from [Lesson 1](/courses/django-saas-foundations/lesson-01-getting-started-with-django-on-flyio/), the next step is exposing your data over HTTP as JSON. Django REST Framework (DRF) is the tool I use for that across client SaaS apps, Vue frontends, and mobile backends.

## Why Django REST Framework?

DRF handles the repetitive parts of API work so you can spend your time on your actual data model and business rules:

- Serialization (converting Django models to JSON and validating incoming payloads)
- Authentication and permission checks
- Pagination, filtering, and search
- ViewSets and routers that wire standard CRUD routes automatically

You get predictable REST endpoints without writing the same five views by hand for every model.

## Step 1: Install DRF and create an app

Activate your project's virtual environment and install Django REST Framework:

```bash
pip install djangorestframework
```

If you followed Lesson 1, you only created the `core` project package so far. Create a Django app named `app` to hold your models, serializers, and views:

```bash
python manage.py startapp app
```

Register both `"rest_framework"` and `"app"` in `INSTALLED_APPS` inside `core/settings.py`:

```python
INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "rest_framework",
    "app",
]
```

If you skip adding `"app"` here, Django will not detect your new models when you run `makemigrations`.

## Step 2: Create a model

In `app/models.py`, define a `Quote` model:

```python
from django.db import models


class Quote(models.Model):
    text = models.TextField()
    author = models.CharField(max_length=255)
    category = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.author}: {self.text[:40]}"
```

Generate and apply the database migration:

```bash
python manage.py makemigrations
python manage.py migrate
```

## Step 3: Create a serializer

Serializers turn Django model instances into JSON for outgoing responses and validate incoming JSON before saving to the database.

Create `app/serializers.py`:

```python
from rest_framework import serializers
from .models import Quote


class QuoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Quote
        fields = ["id", "text", "author", "category", "created_at"]
        read_only_fields = ["id", "created_at"]
```

Listing `fields` explicitly is safer than using `fields = "__all__"`. If you add an internal column to the model later, you will not accidentally expose it in API responses.

## Step 4: Create a ViewSet

`ModelViewSet` gives you list, retrieve, create, update, partial update, and delete endpoints in one class.

In `app/views.py`:

```python
from rest_framework import viewsets
from .models import Quote
from .serializers import QuoteSerializer


class QuoteViewSet(viewsets.ModelViewSet):
    queryset = Quote.objects.all().order_by("-created_at")
    serializer_class = QuoteSerializer
```

Keeping `.order_by("-created_at")` on the queryset gives you deterministic ordering right away and prevents pagination warnings later.

## Step 5: Register the API routes

Create `app/urls.py` and wire `QuoteViewSet` into DRF's `DefaultRouter`:

```python
from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import QuoteViewSet

router = DefaultRouter()
router.register(r"quotes", QuoteViewSet, basename="quote")

urlpatterns = [
    path("api/", include(router.urls)),
]
```

Setting `basename="quote"` explicitly is optional when a ViewSet defines `queryset`, but adding it now keeps your routes working if you switch to a dynamic `get_queryset()` method later.

Next, include `app.urls` and DRF's login views in `core/urls.py`:

```python
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api-auth/", include("rest_framework.urls")),
    path("", include("app.urls")),
]
```

`DefaultRouter` automatically maps `/api/quotes/` (for `GET` and `POST`) and `/api/quotes/<id>/` (for `GET`, `PUT`, `PATCH`, and `DELETE`). Adding `api-auth/` puts a login button in DRF's browsable API.

## Step 6: Test the API locally

Start the development server:

```bash
python manage.py runserver
```

Open this URL in your browser:

```text
http://127.0.0.1:8000/api/quotes/
```

DRF renders an interactive HTML interface where you can inspect JSON responses and test `POST`, `PUT`, and `DELETE` requests directly from your browser.

## Step 7: Set safe default permissions

By default, DRF uses `AllowAny`, which means anyone who can reach your URL can create, edit, and delete records. That is fine on `127.0.0.1`, but you should not deploy an open write endpoint to the public internet.

Add a `REST_FRAMEWORK` block in `core/settings.py` that allows public reads while requiring login for writes:

```python
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework.authentication.SessionAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.IsAuthenticatedOrReadOnly",
    ],
}
```

With `IsAuthenticatedOrReadOnly`, anyone can `GET /api/quotes/`, while `POST`, `PUT`, `PATCH`, and `DELETE` require an authenticated user. To test writes locally, create an admin account:

```bash
python manage.py createsuperuser
```

Then click "Log in" in the top right of the browsable API at `http://127.0.0.1:8000/api/quotes/`. In [Lesson 3](/courses/django-saas-foundations/lesson-03-adding-authentication-with-djoser-and-simplejwt/), we will replace session auth with JWT authentication using Djoser and SimpleJWT.

## Optional: Add pagination, filtering, and search

Returning every row in a single response breaks down fast once a table grows. Add pagination directly inside your existing `REST_FRAMEWORK` dictionary in `core/settings.py` so you keep your auth and permission settings intact:

```python
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework.authentication.SessionAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.IsAuthenticatedOrReadOnly",
    ],
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 10,
}
```

DRF includes `SearchFilter` out of the box for keyword queries. If you also want exact field filtering (like filtering by a specific category or author), install `django-filter`:

```bash
pip install django-filter
```

Add `"django_filters"` to `INSTALLED_APPS` in `core/settings.py`:

```python
INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "rest_framework",
    "django_filters",
    "app",
]
```

Then update `app/views.py` to wire both backends while keeping `.order_by("-created_at")` on the queryset (otherwise `PageNumberPagination` raises an `UnorderedObjectListWarning`):

```python
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, viewsets
from .models import Quote
from .serializers import QuoteSerializer


class QuoteViewSet(viewsets.ModelViewSet):
    queryset = Quote.objects.all().order_by("-created_at")
    serializer_class = QuoteSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ["author", "category"]
    search_fields = ["text", "author", "category"]
```

You can now filter by exact field values or run text searches:

```text
/api/quotes/?category=stoicism
/api/quotes/?search=wisdom
```

## Step 8: Deploy the API to Fly.io

Because the `Dockerfile` from Lesson 1 installs Python packages from `requirements.txt`, update that file before deploying so your container includes `djangorestframework` (and `django-filter` if you installed it):

```bash
pip freeze > requirements.txt
```

Next, make sure your new `Quote` table gets created in Fly Postgres on deploy. Add a `release_command` section to `fly.toml`:

```toml
[deploy]
  release_command = "python manage.py migrate"
```

Deploy the updated app:

```bash
fly deploy
```

(`flyctl deploy` works as an alias if you prefer that command.)

Once the release finishes, visit your live endpoint:

```text
https://yourapp.fly.dev/api/quotes/
```

## Where to go next

You now have a deployed JSON API backed by PostgreSQL, with pagination, filtering, and write protection in place. From here, you can:

- Add token authentication in [Lesson 3: Adding Authentication with Djoser and SimpleJWT](/courses/django-saas-foundations/lesson-03-adding-authentication-with-djoser-and-simplejwt/)
- Connect a frontend in [Lesson 4: Connecting Django and Vue.js](/courses/django-saas-foundations/lesson-04-connecting-django-and-vuejs/)
- Offload background jobs to Celery and Redis once your endpoints need async work
