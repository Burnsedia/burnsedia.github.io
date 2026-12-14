---
title: "django-tenants in 2026: The Exact settings.py for Multi-Tenant SaaS"
description: "The complete django-tenants settings.py: postgresql_backend engine, TenantMainMiddleware order, TenantSyncRouter, SHARED_APPS vs TENANT_APPS, migrate_schemas, plus the five failure modes and a cross-tenant leak test."
seoTitle: "django-tenants settings.py: Engine, Middleware, SHARED_APPS"
seoDescription: "The complete django-tenants settings.py for multi-tenant Django SaaS: postgresql_backend engine, middleware order, SHARED_APPS vs TENANT_APPS, 5 failure modes."
pubDate: "2026-12-14"
heroImage: "/opensourcesoftware-preview.png"
tags: ["django", "django-tenants", "multi-tenant", "postgresql", "saas", "backend"]
schema: "article"
faq:
  - question: "What is the correct DATABASES ENGINE for django-tenants?"
    answer: "django_tenants.postgresql_backend. It replaces the stock django.db.backends.postgresql engine so the connection can set PostgreSQL's search_path per request. PostgreSQL is required, because django-tenants relies on schemas and search_path. Leaving the stock engine in place is the single most common setup failure, because the app starts and then every query reads from the wrong schema."
  - question: "Where does TenantMainMiddleware go in the MIDDLEWARE list?"
    answer: "At the very top, before Django's own middleware, because it picks the tenant from the request host and sets the schema before anything else runs. One exception: if you added a health check middleware, keep that in front of TenantMainMiddleware, because the probes' host matches no tenant and would 404 otherwise."
  - question: "What is the difference between SHARED_APPS and TENANT_APPS?"
    answer: "SHARED_APPS are migrated into the public schema once, and TENANT_APPS are migrated into every tenant schema. If SHARED_APPS is set, only those apps sync to public; if TENANT_APPS is set, only those sync to each tenant. Keep django.contrib.auth and django.contrib.sessions together in the same list, because a session points at a user and both tables must live in the same schema."
  - question: "Why does migrate_schemas --shared fail on a non-empty database?"
    answer: "Because django-tenants expects to manage every schema from the first migration. The official install docs say your database should be empty the first time you run it. If you point migrate_schemas at a database that already has tables from a plain migrate, you get a half-created public schema and a tenant model that does not match. Start from an empty database, or drop and recreate it."
  - question: "How do I stop one tenant from reading another tenant's rows?"
    answer: "Do not rely on a WHERE clause. TenantMainMiddleware sets PostgreSQL's search_path to the tenant schema plus public before URL resolution, so Project.objects.all() reads only that tenant's table. Then prove it: create two tenants, write a row in each, and request the same endpoint on both subdomains. If either sees the other's row, your middleware order or your app split is wrong. Lock JWT tokens to the active schema too, because the default SimpleJWT payload only carries user_id and the same SECRET_KEY signs every tenant's tokens."
  - question: "When should I use django-tenants instead of a row-level tenant_id?"
    answer: "Use django-tenants when you want isolation enforced by the database rather than by every query you write. Schema-per-tenant means a forgotten filter cannot leak another customer's rows, one pg_dump per schema exports a single customer cleanly, and you do not add an organization_id to every model. Row-level tenant_id is simpler to operate and fine when your team is disciplined and the data is not regulated. The failure mode of row-level is a missing filter. The failure mode of schemas is a longer migration."
---

**TL;DR:** Four settings lines make django-tenants work: `ENGINE` set to `django_tenants.postgresql_backend`, `DATABASE_ROUTERS` set to `django_tenants.routers.TenantSyncRouter`, `TenantMainMiddleware` as the first entry in `MIDDLEWARE`, and `django.template.context_processors.request` in your template context processors. Then use `migrate_schemas --shared` on an empty database, never plain `migrate`. Verified against django-tenants 4.1.3 on 2026-12-14.

This page is the short version. The full build, including tenant models, JWT locking, and Fly.io deploy notes, is [Lesson 6 of the Django SaaS Foundations course](/courses/django-saas-foundations/lesson-06-how-to-use-django-for-multi-tenant-saas/). What is below is the part that page does not have: the settings in one copy-paste block, the five ways this setup actually breaks, and a leak test you can run before you ship.

## The working settings.py

```python
SHARED_APPS = [
    "django_tenants",              # must be first
    "tenancy",                     # your Client and Domain models
    "django.contrib.contenttypes",
    "django.contrib.auth",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.admin",
    "django.contrib.staticfiles",
    "corsheaders",
    "rest_framework",
]

TENANT_APPS = [
    # Each tenant schema gets its own users, sessions, and admin
    "django.contrib.auth",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.admin",
    "rest_framework_simplejwt.token_blacklist",
    # Your tenant-isolated domain apps
    "projects",
]

INSTALLED_APPS = list(SHARED_APPS) + [
    app for app in TENANT_APPS if app not in SHARED_APPS
]

TENANT_MODEL = "tenancy.Client"
TENANT_DOMAIN_MODEL = "tenancy.Domain"

DATABASES = {
    "default": {
        "ENGINE": "django_tenants.postgresql_backend",   # not the stock backend
        "NAME": "yourdb",
        "USER": "youruser",
        "PASSWORD": "yourpass",
        "HOST": "localhost",
        "PORT": "5432",
    }
}

DATABASE_ROUTERS = ("django_tenants.routers.TenantSyncRouter",)

MIDDLEWARE = [
    "django_tenants.middleware.main.TenantMainMiddleware",  # must be first
    "django.middleware.security.SecurityMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
]

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",  # required
                # ... your other processors
            ],
        },
    },
]

ROOT_URLCONF = "core.urls_tenants"
PUBLIC_SCHEMA_URLCONF = "core.urls_public"
```

Then, on an empty database:

```bash
python manage.py makemigrations
python manage.py migrate_schemas --shared
```

## Why ENGINE must be `django_tenants.postgresql_backend`

The stock `django.db.backends.postgresql` engine has no idea a tenant exists. The django-tenants backend wraps it and sets PostgreSQL's `search_path` to `<tenant>, public` for the connection, which is what makes `Project.objects.all()` read only the current customer's table without a single `WHERE` clause in your code.

PostgreSQL is not optional. django-tenants is built on schemas, and schemas are a PostgreSQL feature. The [official README](https://github.com/django-tenants/django-tenants) describes the design as the semi-isolated approach: one database, one schema per tenant.

If you leave the stock engine in place, the app usually starts fine. Every query then reads from `public`, which means either empty results or, worse, every customer seeing the same rows. That is why it is the first thing to check.

## Middleware order, and the one exception

`TenantMainMiddleware` goes first. It reads the request host, looks the tenant up in the domain table, and sets the schema before URL resolution runs. If it sits after session or auth middleware, those run against the wrong schema.

The exception is a health check. [Sevalla's multitenancy guide](https://docs.sevalla.com/guides/python/django/multitenancy) puts it plainly: if you added health check middleware, keep it in front of `TenantMainMiddleware`, because the probes' host matches no tenant. A liveness probe hitting a host that belongs to nobody will 404, your platform will mark the instance unhealthy, and you will spend an afternoon debugging a deploy that was fine.

## SHARED_APPS vs TENANT_APPS

`SHARED_APPS` migrate into `public` once. `TENANT_APPS` migrate into every tenant schema. Both are tuples of app labels that look exactly like `INSTALLED_APPS`, and both replace it.

Two rules that are not obvious.

**Deduplicate.** `INSTALLED_APPS = list(SHARED_APPS) + list(TENANT_APPS)` raises `ImproperlyConfigured` because app labels appear twice. Use the comprehension in the block above.

**Keep auth and sessions in the same list.** A session row points at a user row. If `django.contrib.auth` is shared and `django.contrib.sessions` is tenant-scoped, the session lookup resolves against a schema that has no matching user table. The Sevalla guide states the rule directly: a session points at a user, so both tables must be in the same schema.

If you want one global account that belongs to several tenants instead of isolated users per subdomain, use `django-tenant-users` rather than wiring cross-schema foreign keys by hand.

## The five failure modes

These are the ones that cost real time. Error text below is what I have actually seen or what the docs state; where I have not seen an exact string, I describe the symptom instead of inventing one.

| Symptom | Cause | One-line fix |
|---|---|---|
| Everything 404s on `localhost`, even the admin | No `Client` row with `schema_name="public"` and no `Domain` attached to it. The middleware looks the host up in the domain table and finds nothing. | Create the public tenant and its Domain in `manage.py shell` before starting the dev server. |
| `ImproperlyConfigured` on startup | Duplicate app label, from `list(SHARED_APPS) + list(TENANT_APPS)` without filtering | Use the dedup comprehension. |
| Tenant-only view on the main domain throws `ProgrammingError` | No `PUBLIC_SCHEMA_URLCONF`, so a request to `www.yourapp.com/api/projects/` resolves against `public`, where `projects` does not exist | Set `PUBLIC_SCHEMA_URLCONF` to your public URLconf. |
| Health check fails and the deploy rolls back | Probe host matches no tenant, and the health middleware sits behind `TenantMainMiddleware` | Move the health check middleware in front. |
| Cross-tenant login: a token from `acme.` works on `beta.` | SimpleJWT signs every token with the same `SECRET_KEY` and puts only `user_id` in the payload, so `user_id=1` in one schema is `user_id=1` in the other | Stamp `connection.schema_name` on the token at login and verify it in both `get_user()` and the refresh serializer. |

The last one is the serious one, and it is covered step by step in [Lesson 6](/courses/django-saas-foundations/lesson-06-how-to-use-django-for-multi-tenant-saas/).

## The cross-tenant leak test

Run this before you ship, not after a customer notices.

1. Create two tenants: `acme` and `beta`.
2. Sign in on `acme.localhost`, create a project named `ACME-SECRET`.
3. Sign in on `beta.localhost`, create a project named `BETA-SECRET`.
4. Request `/api/projects/` on `acme.localhost`. Expect exactly one row: `ACME-SECRET`.
5. Request `/api/projects/` on `beta.localhost`. Expect exactly one row: `BETA-SECRET`.
6. Take the JWT from step 2 and send it to `beta.localhost`. Expect a 401. If it returns 200, the token is not tenant-bound and you have an auth bypass, not a data leak.
7. Confirm at the database level: `select schemaname, tablename from pg_tables where tablename like 'projects%';` should show `projects_project` in both tenant schemas and not in `public`.

Step 6 is the one people skip. Steps 4 and 5 pass on a setup that still has the JWT hole, because the schema switch works and only the token check is missing.

## Version note

Verified 2026-12-14 against django-tenants 4.1.3 on PyPI, which requires Python 3.10 or newer and pins `django>=5.2,<6.2`. [Sevalla's guide](https://docs.sevalla.com/guides/python/django/multitenancy) records django-tenants 4.0 supporting Django 5.2, 6.0, and 6.1 on PostgreSQL only. Check your own pins before you copy the block above, because the supported Django window moves.

One deployment detail that catches people: if you use PgBouncer, be careful. django-tenants switches schemas by setting the session `search_path`, and transaction-mode pooling can bleed that across requests when connections are reused without resetting session state. Use session pooling, or confirm your pooler resets `search_path`, and test with `CONN_MAX_AGE = 0`.

## Where to go next

- [Lesson 6: Multi-Tenant SaaS with django-tenants](/courses/django-saas-foundations/lesson-06-how-to-use-django-for-multi-tenant-saas/) is the full build, including tenant-bound JWT and the Fly.io notes.
- [Lesson 2: Building a REST API with Django and DRF](/courses/django-saas-foundations/lesson-02-building-a-rest-api-with-django-and-drf/) is the API layer this sits on.
- [Lesson 3: Authentication with Djoser and SimpleJWT](/courses/django-saas-foundations/lesson-03-adding-authentication-with-djoser-and-simplejwt/) is where the token hole starts.
- The [full course index](/courses/) is free.

If you are building this for a client rather than for yourself, I do this for a living. [Unlimited Dev Partner](/services/unlimited-dev/) is $4,000 per month, async on Trello, no status meetings, and I cap it at 2 active clients.
