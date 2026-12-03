---
title: "Lesson 6: Multi-Tenant SaaS with django-tenants"
description: "Build a multi-tenant Django app with django-tenants using PostgreSQL schemas, subdomain routing, tenant-scoped JWT auth, and Fly.io deploy settings."
seoTitle: "Build Multi-Tenant SaaS in Django with django-tenants"
seoDescription: "Step-by-step multi-tenant Django guide covering django-tenants, PostgreSQL schemas, subdomain routing, tenant-bound SimpleJWT auth, and Fly.io setup."
pubDate: "2025-10-24"
lesson: 6
tags: ["django", "saas", "multi-tenant", "django-tenants", "postgresql", "fly.io"]
heroImage: "/CyberPunkLogo2.jpg"
faq:
  - question: "Is django-tenants better than custom tenant middleware?"
    answer: "For most teams, yes. It handles PostgreSQL schema creation, request-level schema switching, and schema-aware migrations so you do not have to maintain fragile routing code yourself."
  - question: "Can I run multi-tenant Django on one PostgreSQL database?"
    answer: "Yes. django-tenants stores shared tables in the public schema and creates a separate PostgreSQL schema for each customer inside the same database."
  - question: "What breaks most often in multi-tenant Django setups?"
    answer: "Running standard migrate instead of migrate_schemas, forgetting to create the public tenant row, sharing auth tables by mistake, and accepting JWT tokens across subdomains are the most common failure points."
---

Hand-rolling multi-tenant middleware, custom queryset filters, and manual schema switching is a fast way to ship a cross-tenant data leak. `django-tenants` already solves the hard plumbing on top of PostgreSQL: one database, a `public` schema for shared records, an isolated schema for each customer, and automatic subdomain routing.

This lesson wires `django-tenants` into the stack from the earlier lessons: [Django REST Framework](/courses/django-saas-foundations/lesson-02-building-a-rest-api-with-django-and-drf/), [Djoser with SimpleJWT](/courses/django-saas-foundations/lesson-03-adding-authentication-with-djoser-and-simplejwt/), [Vue 3](/courses/django-saas-foundations/lesson-04-connecting-django-and-vuejs/), and [Fly.io](/courses/django-saas-foundations/lesson-01-getting-started-with-django-on-flyio/). PostgreSQL is required because `django-tenants` relies on PostgreSQL schemas and `search_path`.

## What you will build

- A `public` schema holding tenant records, domains, and global admin access
- An isolated PostgreSQL schema per customer with its own user and app tables
- Subdomain routing that maps `acme.yourapp.com` to the `acme` schema
- Management commands to provision tenants and migrate schemas safely
- Tenant-bound SimpleJWT authentication that rejects tokens replayed across subdomains

## Install django-tenants and create the tenancy app

Install `django-tenants` along with a PostgreSQL adapter if it is not already in your environment:

```bash
pip install django-tenants psycopg2-binary
```

Create an app to hold your tenant and domain models:

```bash
python manage.py startapp tenancy
```

In `tenancy/models.py`, subclass `TenantMixin` and `DomainMixin`:

```python
from django.db import models
from django_tenants.models import DomainMixin, TenantMixin


class Client(TenantMixin):
    name = models.CharField(max_length=255)
    paid_until = models.DateField(null=True, blank=True)
    on_trial = models.BooleanField(default=True)

    # Automatically create and migrate the tenant schema on save()
    auto_create_schema = True

    def __str__(self):
        return self.name


class Domain(DomainMixin):
    pass
```

`TenantMixin` adds the `schema_name` field, and `DomainMixin` adds `domain`, `tenant`, and `is_primary`.

Register both models in `tenancy/admin.py` using `TenantAdminMixin` so saving or deleting a `Client` in Django Admin does not trip cross-schema database checks:

```python
from django.contrib import admin
from django_tenants.admin import TenantAdminMixin
from .models import Client, Domain


@admin.register(Client)
class ClientAdmin(TenantAdminMixin, admin.ModelAdmin):
    list_display = ("name", "schema_name", "on_trial", "paid_until")


@admin.register(Domain)
class DomainAdmin(admin.ModelAdmin):
    list_display = ("domain", "tenant", "is_primary")
```

## Configure settings.py

`django-tenants` replaces a flat `INSTALLED_APPS` list with `SHARED_APPS` (migrated to the `public` schema) and `TENANT_APPS` (migrated to every tenant schema).

Pay close attention to where `django.contrib.auth` lives. If you only put `django.contrib.auth` in `SHARED_APPS`, PostgreSQL's `search_path` falls back to `public.auth_user` and every subdomain shares one user table. To give each customer isolated users, sessions, admin logs, and JWT token blacklists while keeping a public admin site for managing `Client` and `Domain`, put the auth apps in both lists and deduplicate `INSTALLED_APPS`:

```python
SHARED_APPS = [
    "django_tenants",  # must be first
    "tenancy",         # contains Client and Domain
    "django.contrib.contenttypes",
    "django.contrib.auth",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.admin",
    "django.contrib.staticfiles",
    "corsheaders",
    "rest_framework",
    "djoser",
    "rest_framework_simplejwt",
]

TENANT_APPS = [
    # Each tenant schema gets its own users, sessions, admin, and token blacklist
    "django.contrib.auth",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.admin",
    "rest_framework_simplejwt.token_blacklist",

    # Domain apps isolated per customer
    "projects",
]

INSTALLED_APPS = list(SHARED_APPS) + [
    app for app in TENANT_APPS if app not in SHARED_APPS
]

TENANT_MODEL = "tenancy.Client"
TENANT_DOMAIN_MODEL = "tenancy.Domain"
```

Do not use `list(SHARED_APPS) + list(TENANT_APPS)` without deduplicating. Django raises `ImproperlyConfigured` if any app label appears twice in `INSTALLED_APPS`. Keep `django.contrib.contenttypes` in `SHARED_APPS` only so tenant tables reference one shared `django_content_type` table through PostgreSQL's `search_path`.

If you added a custom `users` app (`AUTH_USER_MODEL = "users.User"`) in [Lesson 3](/courses/django-saas-foundations/lesson-03-adding-authentication-with-djoser-and-simplejwt/), add `"users"` to both `SHARED_APPS` and `TENANT_APPS` anywhere `"django.contrib.auth"` appears. If you want one global user account that can belong to multiple tenants instead of isolated users per subdomain, look at `django-tenant-users` rather than wiring cross-schema foreign keys by hand.

Next, switch the database backend, add the tenant router, and put `TenantMainMiddleware` at the very top of `MIDDLEWARE`:

```python
DATABASES = {
    "default": {
        "ENGINE": "django_tenants.postgresql_backend",
        "NAME": "yourdb",
        "USER": "youruser",
        "PASSWORD": "yourpass",
        "HOST": "localhost",
        "PORT": "5432",
    }
}

DATABASE_ROUTERS = (
    "django_tenants.routers.TenantSyncRouter",
)

MIDDLEWARE = [
    "django_tenants.middleware.main.TenantMainMiddleware",  # must be first
    "django.middleware.security.SecurityMiddleware",
    "corsheaders.middleware.CorsMiddleware",                # before CommonMiddleware
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]
```

Allow wildcard subdomains in `ALLOWED_HOSTS`, configure CORS with regexes so your Vue frontend works across customer subdomains, and split public and tenant URL configurations:

```python
ALLOWED_HOSTS = [".localhost", "127.0.0.1", ".yourapp.com"]

CORS_ALLOWED_ORIGIN_REGEXES = [
    r"^http://[\w-]+\.localhost:5173$",
    r"^https://[\w-]+\.yourapp\.com$",
]

ROOT_URLCONF = "core.urls_tenants"
PUBLIC_SCHEMA_URLCONF = "core.urls_public"
```

Setting `PUBLIC_SCHEMA_URLCONF` keeps tenant-only views off your main marketing domain. Without it, a request to `www.yourapp.com/api/projects/` hits the `public` schema and crashes with `ProgrammingError` because `projects` only exists inside tenant schemas.

## Run initial migrations and bootstrap the public tenant

Never run `python manage.py migrate` in a `django-tenants` project. Always use `migrate_schemas`.

First, generate migrations and migrate the `public` schema:

```bash
python manage.py makemigrations
python manage.py migrate_schemas --shared
```

Before you start the dev server or create customer tenants, you must create a `Client` row with `schema_name="public"` and attach a `Domain` to it. PostgreSQL already has a `public` schema, so `save()` will not try to recreate it, but `TenantMainMiddleware` still looks up the request host in `tenancy_domain`. Without that row, requests to `localhost` fail with a 404.

Seed the public tenant in `python manage.py shell`:

```python
from tenancy.models import Client, Domain

public_tenant = Client(schema_name="public", name="Public")
public_tenant.save()

Domain.objects.create(
    domain="localhost",
    tenant=public_tenant,
    is_primary=True,
)
```

In production, attach your apex or `www` domain (for example `www.yourapp.com`) to the `public` tenant the same way.

## Provision customer tenants

`django_tenants` ships with a built-in interactive `create_tenant` command:

```bash
python manage.py create_tenant
```

For scripting, onboarding webhooks, or CI, it helps to have a non-interactive command with predictable flags. Give it a distinct name like `provision_tenant` instead of `create_tenant`. Because `django_tenants` sits first in `INSTALLED_APPS`, Django's command loader lets `django_tenants` shadow any custom `create_tenant.py` in your own app.

Create `tenancy/management/commands/provision_tenant.py`:

```python
from datetime import date
from django.core.management.base import BaseCommand
from tenancy.models import Client, Domain


class Command(BaseCommand):
    help = "Provision a tenant schema and its primary domain"

    def add_arguments(self, parser):
        parser.add_argument("--schema", required=True, help="Schema name (e.g. acme)")
        parser.add_argument("--name", required=True, help="Tenant name (e.g. Acme Inc)")
        parser.add_argument("--domain", required=True, help="Domain (e.g. acme.yourapp.com)")
        parser.add_argument("--paid-until", default=None, help="ISO date YYYY-MM-DD")

    def handle(self, *args, **opts):
        client = Client(
            schema_name=opts["schema"],
            name=opts["name"],
        )
        if opts["paid_until"]:
            client.paid_until = date.fromisoformat(opts["paid_until"])

        # auto_create_schema=True creates the schema and runs TENANT_APPS migrations
        client.save()

        Domain.objects.create(
            domain=opts["domain"],
            tenant=client,
            is_primary=True,
        )
        self.stdout.write(
            self.style.SUCCESS(f"Created tenant {client} at {opts['domain']}")
        )
```

Run it to provision your first tenant:

```bash
python manage.py provision_tenant --schema=acme --name="Acme Inc" --domain=acme.localhost
```

Because `auto_create_schema = True` is set on `Client`, calling `client.save()` creates the `acme` schema in PostgreSQL and runs every migration in `TENANT_APPS` against it automatically.

## Split URL routing and create tenant-scoped models

Keep `core/urls_public.py` limited to shared routes such as public admin, health checks, or signup endpoints:

```python
from django.contrib import admin
from django.urls import path

urlpatterns = [
    path("admin/", admin.site.urls),
]
```

Put your tenant API and auth routes in `core/urls_tenants.py`:

```python
from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("djoser.urls")),
    path("api/auth/", include("djoser.urls.jwt")),
    path("api/projects/", include("projects.urls")),
]
```

Any model inside an app listed in `TENANT_APPS` lives inside each customer's schema. You do not need an `organization_id` foreign key or manual queryset filtering on every view because PostgreSQL isolates the tables per schema.

For example, in `projects/models.py`:

```python
from django.db import models


class Project(models.Model):
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name
```

When a request arrives at `acme.yourapp.com`, `TenantMainMiddleware` sets PostgreSQL's `search_path` to `acme, public` before URL resolution, so `Project.objects.all()` reads only `acme.projects_project`.

## Manage superusers per schema

Create a superuser for the public admin site with the normal command:

```bash
python manage.py createsuperuser
```

Create a superuser inside a specific tenant schema with `tenant_command`:

```bash
python manage.py tenant_command createsuperuser --schema=acme
```

Because `django.contrib.auth` is in `TENANT_APPS`, that superuser exists only inside `acme.auth_user` and cannot log in on another customer's subdomain.

## Lock SimpleJWT tokens to the active tenant

By default, SimpleJWT signs every token with the same `SECRET_KEY` and puts only `user_id` in the payload. Paired with `django-tenants`, that creates a cross-tenant auth bypass: if user ID `1` logs into `acme.yourapp.com`, they get a valid JWT for `user_id=1`. If they send that exact `Authorization: Bearer <token>` header to `beta.yourapp.com`, default `JWTAuthentication` verifies the signature, looks up `user_id=1` in the `beta` schema, and logs them in as Beta's admin.

Close that hole by stamping `connection.schema_name` onto every token at login and verifying it on both authenticated requests and token refreshes.

Create `tenancy/serializers.py`:

```python
from django.db import connection
from rest_framework_simplejwt.exceptions import InvalidToken
from rest_framework_simplejwt.serializers import (
    TokenObtainPairSerializer,
    TokenRefreshSerializer,
)


class TenantTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["schema_name"] = connection.schema_name
        return token


class TenantTokenRefreshSerializer(TokenRefreshSerializer):
    def validate(self, attrs):
        refresh = self.token_class(attrs["refresh"])
        if refresh.get("schema_name") != connection.schema_name:
            raise InvalidToken("Token does not match the active tenant.")
        return super().validate(attrs)
```

Create `tenancy/authentication.py`:

```python
from django.db import connection
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.exceptions import InvalidToken


class TenantAwareJWTAuthentication(JWTAuthentication):
    def get_user(self, validated_token):
        if validated_token.get("schema_name") != connection.schema_name:
            raise InvalidToken("Token does not match the active tenant.")
        return super().get_user(validated_token)
```

Checking `schema_name` inside `get_user()` stops a cross-tenant token before Django even queries the target schema's user table.

Wire these classes into `settings.py`:

```python
from datetime import timedelta

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "tenancy.authentication.TenantAwareJWTAuthentication",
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
    "TOKEN_OBTAIN_SERIALIZER": "tenancy.serializers.TenantTokenObtainPairSerializer",
    "TOKEN_REFRESH_SERIALIZER": "tenancy.serializers.TenantTokenRefreshSerializer",
}
```

Because `djoser.urls.jwt` delegates directly to SimpleJWT's views, `/api/auth/jwt/create/` and `/api/auth/jwt/refresh/` pick up both custom serializers automatically. Your Vue SPA from [Lesson 4](/courses/django-saas-foundations/lesson-04-connecting-django-and-vuejs/) keeps calling the same paths with `Authorization: Bearer <token>`, just pointed at the customer's subdomain.

## Migrations and tenant commands in releases

After changing models in `SHARED_APPS`, run:

```bash
python manage.py makemigrations
python manage.py migrate_schemas --shared
```

After changing models in `TENANT_APPS`, run:

```bash
python manage.py makemigrations
python manage.py migrate_schemas --tenant
```

In your CI/CD deploy step or Fly.io `release_command` (covered in [Lesson 5](/courses/django-saas-foundations/lesson-05-django-ci-cd-pipeline-with-github-actions/)), run `python manage.py migrate_schemas` with no flags to migrate `public` first and then every tenant schema. Once you have dozens of tenants, pass `--executor=parallel` to cut down deploy time.

To run a Django management command inside one schema, use `tenant_command`:

```bash
python manage.py tenant_command loaddata demo_data.json --schema=acme
```

To run a database command across every tenant schema, use `all_tenants_command`:

```bash
python manage.py all_tenants_command clearsessions --no-public
```

Commands that never touch the database, such as `collectstatic`, should still run once normally with `python manage.py collectstatic --noinput`.

## Local development with subdomains

Use `*.localhost` domains like `acme.localhost` and `demo.localhost` in development rather than `.local`. Modern browsers and OS resolvers map `*.localhost` straight to `127.0.0.1` without editing `/etc/hosts`, and `.local` frequently triggers 5-second mDNS timeouts on macOS and Linux.

Seed a local demo tenant like this:

```bash
python manage.py provision_tenant --schema=demo --name="Demo Co" --domain=demo.localhost
python manage.py tenant_command loaddata demo_data.json --schema=demo
```

Then start Django with `python manage.py runserver` and hit `http://demo.localhost:8000/api/projects/`.

## Production notes for Fly.io and PostgreSQL

- One managed Postgres instance can comfortably hold hundreds of schemas before you hit catalog or migration-speed limits. Backups run per database, and you can export a single customer with `pg_dump --schema=acme`.
- Be careful with PgBouncer. `django-tenants` switches schemas by setting PostgreSQL's session `search_path`. PgBouncer in `transaction` pooling mode can bleed `search_path` across requests if connections are reused without resetting session state, so use `session` pooling (or confirm your pooler resets `search_path`) and test with `CONN_MAX_AGE = 0`.
- For wildcard subdomains on Fly.io, point `*.yourapp.com` at your Fly app IP and run `fly certs add "*.yourapp.com"`. Wildcard certificates require DNS-01 validation, so add the `_acme-challenge` CNAME record that Fly prints.
- Fly terminates TLS at the edge and forwards plain HTTP to your container. If you enable `SECURE_SSL_REDIRECT = True`, you must also set `SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")` or Django will loop 301 redirects forever.

## When to move to separate databases

Schema-per-tenant gets you far with low operational overhead. Graduate specific customers to separate databases only when you hit compliance requirements, regional data residency rules, or a noisy neighbor saturating disk I/O. At that point you can either spin up a dedicated Fly app and Postgres cluster for that enterprise customer or route premium tenants to dedicated database aliases with a custom router while keeping smaller accounts in the shared database.

## Next steps

With multi-tenant schema isolation and tenant-bound JWT auth in place, continue through the course:

- [Lesson 7: How I Build MVPs in 7 Days](/courses/django-saas-foundations/lesson-07-how-i-build-mvps-in-7-days/)
- [Lesson 8: How to Build White-Label SaaS for Clients](/courses/django-saas-foundations/lesson-08-how-to-build-white-label-saas-for-clients/)
