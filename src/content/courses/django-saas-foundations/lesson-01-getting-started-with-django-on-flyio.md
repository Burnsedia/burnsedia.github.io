---
title: "Lesson 1: Getting Started with Django on Fly.io"
description: "Step-by-step guide to deploying a Django app with Docker, WhiteNoise, and PostgreSQL on Fly.io."
seoTitle: "Deploy Django on Fly.io with Docker (Step-by-Step)"
seoDescription: "Deploy a Django app with Docker, WhiteNoise, and PostgreSQL on Fly.io without AWS boilerplate or managed hosting markup."
pubDate: "2025-10-24"
lesson: 1
tags: ["django", "fly.io", "deployment", "docker"]
heroImage: "/CyberPunkLogo2.jpg"
faq:
  - question: "How much does it cost to host Django on Fly.io?"
    answer: "Fly.io includes a $5/month free usage credit on the Free plan (credit card required). A small Django app on a 256MB or 512MB shared-cpu-1x machine typically runs $2 to $4/month for compute, plus whatever you choose for PostgreSQL."
  - question: "Do I need Docker installed locally to deploy Django to Fly.io?"
    answer: "No. Fly.io builds your Dockerfile on remote builder machines by default. Local Docker is optional, though it is handy if you want to test containers on your own machine before deploying."
  - question: "Why choose Fly.io over AWS or Heroku for Django?"
    answer: "Fly.io runs standard Docker containers with fast CLI deploys and predictable per-second pricing, without AWS IAM and VPC boilerplate or Heroku dyno markups."
---

When I spin up a new Django SaaS project or client backend, I usually deploy it to Fly.io first. You write a standard `Dockerfile`, run a couple of CLI commands, and get HTTPS, Postgres, and a live URL without spending half a day fighting AWS IAM policies and VPC routing tables.

This lesson walks through taking a fresh Django project from your laptop to a live Fly.io deployment with Gunicorn, WhiteNoise, PostgreSQL, and automatic database migrations.

## What you need

- Python 3.12 or newer (works with Django 4.2 LTS, 5.2 LTS, and 6.x)
- A Fly.io account at [fly.io](https://fly.io)
- The Fly CLI (`flyctl`)
- Docker installed locally (optional: Fly.io builds images on its remote builders by default, though local Docker helps if you want to test builds locally)

Install the Fly CLI if you do not have it yet:

```bash
curl -L https://fly.io/install.sh | sh
```

Sign in to your account:

```bash
flyctl auth login
```

## Step 1: Create the Django project

Create a project directory, set up a virtual environment, and install the packages you will need for both local development and production:

```bash
mkdir myapp && cd myapp
python3 -m venv venv
source venv/bin/activate
pip install django gunicorn psycopg2-binary dj-database-url whitenoise
django-admin startproject core .
```

Installing `gunicorn`, `psycopg2-binary`, `dj-database-url`, and `whitenoise` upfront saves you from forgetting to update `requirements.txt` later when you build the container.

Run the initial migrations and start the local dev server to verify the setup:

```bash
python manage.py migrate
python manage.py runserver
```

Open `http://127.0.0.1:8000` in your browser, confirm the Django welcome page loads, then stop the server with `Ctrl + C`.

## Step 2: Configure Django for production

Django's default `core/settings.py` has a hardcoded `SECRET_KEY`, `DEBUG = True`, an empty `ALLOWED_HOSTS`, and SQLite only. If you deploy it as-is, you will hit `400 Bad Request` errors, broken CSRF checks on `/admin`, and missing static assets.

Open `core/settings.py` and add these imports near the top:

```python
import os
import dj_database_url
```

Update `SECRET_KEY`, `DEBUG`, `ALLOWED_HOSTS`, and proxy/CSRF settings so Django reads its runtime configuration from environment variables:

```python
SECRET_KEY = os.environ.get("DJANGO_SECRET_KEY", "django-insecure-local-dev-key")
DEBUG = os.environ.get("DEBUG", "False").lower() in ("true", "1", "yes")

APP_NAME = os.environ.get("FLY_APP_NAME")
ALLOWED_HOSTS = ["localhost", "127.0.0.1"]
CSRF_TRUSTED_ORIGINS = []

if APP_NAME:
    ALLOWED_HOSTS.append(f"{APP_NAME}.fly.dev")
    CSRF_TRUSTED_ORIGINS.append(f"https://{APP_NAME}.fly.dev")

SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
```

Two details here matter in practice:

- Fly.io sets `FLY_APP_NAME` automatically on every machine, so `ALLOWED_HOSTS` and `CSRF_TRUSTED_ORIGINS` pick up your `.fly.dev` domain without hardcoding it. When you add a custom domain later, append it to both lists.
- `DEBUG` defaults to `False` if the variable is missing, so you cannot accidentally leave debug mode on in production. When running locally, start the dev server with `DEBUG=True python manage.py runserver`.

Next, replace the `DATABASES` block with `dj-database-url`:

```python
DATABASES = {
    "default": dj_database_url.config(
        default=f"sqlite:///{BASE_DIR / 'db.sqlite3'}",
        conn_max_age=600,
    )
}
```

When `DATABASE_URL` is present in the environment (which Fly sets automatically when you attach Postgres), Django connects to PostgreSQL with persistent connections (`conn_max_age=600`). When `DATABASE_URL` is not set, such as during local development or inside `docker build`, Django falls back cleanly to your local SQLite file instead of crashing with an empty database dictionary.

Now wire up WhiteNoise so Gunicorn can serve compressed, fingerprinted static files directly without setting up S3 or a separate Nginx container. Add `WhiteNoiseMiddleware` right after `SecurityMiddleware` in `MIDDLEWARE`:

```python
MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    # keep Django's remaining default middleware below
]
```

Then configure `STATIC_ROOT` and Django's `STORAGES` setting near the bottom of `core/settings.py`:

```python
STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"

STORAGES = {
    "default": {
        "BACKEND": "django.core.files.storage.FileSystemStorage",
    },
    "staticfiles": {
        "BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage",
    },
}
```

Include the `"default"` backend whenever you override `STORAGES` in Django 4.2 and newer, because Django replaces the entire dictionary rather than merging it.

## Step 3: Add requirements.txt, .dockerignore, and Dockerfile

Freeze your installed packages into `requirements.txt`:

```bash
pip freeze > requirements.txt
```

Whenever you install new Python packages later in this course, re-run `pip freeze > requirements.txt` before deploying.

Create a `.dockerignore` file in the project root so Docker does not copy your local virtual environment, Git history, or SQLite database into the production image:

```text
venv/
__pycache__/
*.pyc
.git/
.env
db.sqlite3
staticfiles/
```

Create a `Dockerfile` in the project root:

```dockerfile
# syntax=docker/dockerfile:1
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

RUN python manage.py collectstatic --noinput

EXPOSE 8080

CMD ["gunicorn", "core.wsgi:application", "--bind", "0.0.0.0:8080", "--workers", "2"]
```

Running `collectstatic --noinput` inside the `Dockerfile` bakes your static assets directly into the container image on every build. `EXPOSE 8080` tells `flyctl` which port Gunicorn listens on.

## Step 4: Initialize Fly.io and attach PostgreSQL

Initialize the Fly app without deploying yet so you can configure migrations and secrets before the first boot:

```bash
flyctl launch --no-deploy
```

During launch, `flyctl` detects your `Dockerfile`, generates a `fly.toml`, and asks if you want to tweak the settings before creating the app. Say yes to pick your app name, choose a primary region close to your users, and attach a PostgreSQL database (or provision one afterward with `flyctl mpg create` and `flyctl mpg attach`).

Your project directory now contains:

```text
.
├── .dockerignore
├── Dockerfile
├── core/
├── fly.toml
├── manage.py
└── requirements.txt
```

Open `fly.toml`, verify `internal_port = 8080` matches your `Dockerfile`, and add a `[deploy]` section with `release_command` so Django runs migrations automatically before every release goes live:

```toml
[http_service]
  internal_port = 8080
  force_https = true
  auto_stop_machines = "stop"
  auto_start_machines = true
  min_machines_running = 0

[deploy]
  release_command = "python manage.py migrate --noinput"
```

Fly runs `release_command` inside a temporary machine built from your new image before replacing the live machines. If a migration fails, the deployment stops and your existing version stays up.

Check that Fly attached your `DATABASE_URL` secret:

```bash
flyctl secrets list
```

`flyctl secrets list` prints secret names and digests, never plaintext values. If you need a direct `psql` shell against your Fly Managed Postgres database later, run `flyctl mpg connect` (or `flyctl postgres connect -a <postgres-app-name>` if you are using legacy unmanaged Fly Postgres).

## Step 5: Set secrets and deploy

Generate a fresh random secret key locally:

```bash
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

Stage your production secrets on Fly.io in a single command (`--stage` stores them in the vault so they take effect on your deploy rather than restarting prematurely):

```bash
flyctl secrets set --stage DJANGO_SECRET_KEY='paste-your-generated-key-here' DEBUG='False'
```

Deploy the app:

```bash
flyctl deploy
```

Fly builds the Docker image on its remote builder, pushes it to the private registry, runs `python manage.py migrate --noinput`, and starts your machine. Once it finishes, open your app URL:

```text
https://your-app-name.fly.dev
```

Because `DEBUG` is `False` and we have not added a custom root view yet, visiting `/` will show Django's `404` page, while `https://your-app-name.fly.dev/admin/` loads the styled Django admin login screen served via WhiteNoise.

## Step 6: Scale machines as traffic grows

Once your app is running and you need more memory or extra instances, you can adjust compute from the CLI. A 256MB VM is tight once you run multiple Gunicorn workers or heavier dependencies, so bumping memory to 512MB is usually the first upgrade worth making:

```bash
flyctl scale vm shared-cpu-1x --vm-memory=512
flyctl scale count 2
```

When you need to update a secret on an already running app later, run `flyctl secrets set KEY='value'` without `--stage` to trigger an immediate rolling restart.

## Why I use Fly.io for indie Django apps

Fly.io sits in a practical middle ground between babying a raw $5 VPS and maintaining an AWS stack:

- The Free plan includes a $5/month usage credit (with a credit card on file) and rolls over to pay-as-you-go billing, with a 256MB `shared-cpu-1x` machine running about $2/month.
- Standard `Dockerfile` deploys mean you are not locked into a proprietary platform buildpack. If you decide to move to a VPS or another container host later, the same `Dockerfile` moves with you.
- Regions, persistent volumes, and Postgres are managed through one CLI (`flyctl`) that drops straight into shell scripts and GitHub Actions.

## Next steps

With a live Django project deployed on Fly.io, you are ready to build out the rest of the SaaS foundation:

- [Lesson 2: Building a REST API with Django and DRF](/courses/django-saas-foundations/lesson-02-building-a-rest-api-with-django-and-drf/)
- [Lesson 3: Adding authentication with Djoser and SimpleJWT](/courses/django-saas-foundations/lesson-03-adding-authentication-with-djoser-and-simplejwt/)
- [Lesson 5: Django CI/CD pipeline with GitHub Actions](/courses/django-saas-foundations/lesson-05-django-ci-cd-pipeline-with-github-actions/)
- [Lesson 6: Multi-tenant SaaS with Django](/courses/django-saas-foundations/lesson-06-how-to-use-django-for-multi-tenant-saas/)
