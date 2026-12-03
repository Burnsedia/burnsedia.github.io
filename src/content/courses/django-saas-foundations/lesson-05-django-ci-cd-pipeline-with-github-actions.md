---
title: "Django CI/CD Pipeline with GitHub Actions"
description: "Automate testing, Docker builds, database migrations, and Fly.io deploys for your Django app with GitHub Actions."
seoTitle: "Django CI/CD with GitHub Actions and Fly.io"
seoDescription: "Set up a GitHub Actions CI/CD pipeline for Django with automated tests, linting, Docker builds, and Fly.io deploys."
pubDate: "2025-10-24"
lesson: 5
tags: ["Django", "Fly.io", "CI/CD", "GitHub Actions", "Docker", "DevOps"]
heroImage: "/CyberPunkLogo2.jpg"
faq:
  - question: "What should run first in a Django CI pipeline?"
    answer: "Run linting and your Django test suite on every pull request and push to main, then build and deploy only after those checks pass on main."
  - question: "Do I need Docker for Django CI/CD on Fly.io?"
    answer: "Docker is the most predictable option because your local container, Fly.io remote build, and production machine all run the same image."
  - question: "How do I handle secrets in GitHub Actions for Fly.io?"
    answer: "Create an app-scoped deploy token with fly tokens create deploy and store it as FLY_API_TOKEN in GitHub Secrets. Keep runtime app secrets like DATABASE_URL and DJANGO_SECRET_KEY on Fly.io, not in GitHub."
---

Running `fly deploy` from your laptop works fine for the first week. Once you start shipping real changes, manual deploys turn into skipped tests, forgotten migrations, and pushing half-finished code from the wrong branch.

A CI/CD pipeline fixes that. Every pull request runs your linter and test suite, and every push to `main` builds your Docker image, runs migrations, and deploys to Fly.io automatically if the checks pass.

## Prerequisites

Before setting up the pipeline, make sure you have:

- A Django app in a GitHub repository (if you need the initial setup, start with [Lesson 1: Getting Started with Django on Fly.io](/courses/django-saas-foundations/lesson-01-getting-started-with-django-on-flyio/))
- A Fly.io account with `flyctl` installed locally
- `gunicorn` listed in your `requirements.txt`

Replace `projectname` in the snippets below with your Django project package name (for example, `core` if you followed Lesson 1).

## Step 1: Dockerize your Django app

If you do not already have a `Dockerfile` in your project root, start with this:

```dockerfile
# Dockerfile
FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Uncomment if you serve static files from the container (for example with WhiteNoise):
# RUN DJANGO_SECRET_KEY=build-placeholder python manage.py collectstatic --noinput

CMD ["gunicorn", "projectname.wsgi:application", "--bind", "0.0.0.0:8000"]
```

Add a `.dockerignore` file so local virtual environments, git history, and dev databases stay out of your build context:

```text
__pycache__
*.pyc
.env
.git
.venv
venv
db.sqlite3
```

Build and test the container locally:

```bash
docker build -t myapp .
docker run -p 8000:8000 --env-file .env myapp
```

Drop `--env-file .env` if your local settings do not require environment variables.

## Step 2: Configure Fly.io for deploys

Initialize your Fly.io app if you have not already:

```bash
fly launch
```

Check the generated `fly.toml` and make sure it builds from your `Dockerfile`, exposes port `8000`, and runs migrations via `release_command`:

```toml
app = "your-app-name"
primary_region = "iad"

[build]
  dockerfile = "Dockerfile"

[env]
  DJANGO_SETTINGS_MODULE = "projectname.settings"
  PORT = "8000"

[deploy]
  release_command = "python manage.py migrate --noinput"

[http_service]
  internal_port = 8000
  force_https = true
  auto_stop_machines = "stop"
  auto_start_machines = true
  min_machines_running = 0
```

Watch out for two things in `fly.toml`:

- Do not put `image = "..."` under `[build]` when deploying from source. That tells `flyctl` to skip building your `Dockerfile` and pull a prebuilt image instead.
- Make sure `internal_port` matches the port Gunicorn binds to (`8000` here). Without `[http_service]`, Fly.io will not route public HTTP traffic to your app.

## Step 3: Add runtime secrets to Fly.io

Set your production environment variables on Fly.io in a single command so your app only restarts once:

```bash
fly secrets set \
  DJANGO_SECRET_KEY='replace-with-a-real-secret-key' \
  DEBUG='False' \
  DATABASE_URL='postgresql://user:password@host:5432/dbname'
```

If you created and attached Fly Postgres during `fly launch` or with `fly postgres attach`, `DATABASE_URL` is already set for you.

## Step 4: Create a Fly deploy token and add it to GitHub Secrets

Generate an app-scoped deploy token from your project directory (where `fly.toml` lives):

```bash
fly tokens create deploy -x 999999h
```

Use `fly tokens create deploy` instead of `fly auth token`. A personal auth token grants full access to your Fly.io account, while a deploy token is locked to this single app. You can also omit `-x 999999h` if you prefer shorter expiration windows and scheduled rotation.

In your GitHub repository:

1. Open Settings, then Secrets and variables, then Actions.
2. Click New repository secret.
3. Add `FLY_API_TOKEN` with the token printed by `fly tokens create deploy`.

Do not copy your production `DATABASE_URL` or `DJANGO_SECRET_KEY` into GitHub Secrets. Fly Postgres runs on Fly's private `.internal` network, so GitHub Actions runners cannot reach it anyway, and you never want CI tests touching a production database. Fly.io injects your real runtime secrets automatically when the app boots and when `release_command` runs.

## Step 5: Create the GitHub Actions workflow

Create `.github/workflows/deploy.yml`:

```yaml
name: Test and Deploy Django to Fly.io

on:
  pull_request:
    branches:
      - main
  push:
    branches:
      - main

concurrency:
  group: deploy-${{ github.ref }}
  cancel-in-progress: false

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Set up Python
        uses: actions/setup-python@v5
        with:
          python-version: "3.11"
          cache: "pip"

      - name: Install dependencies
        run: |
          python -m pip install --upgrade pip
          pip install -r requirements.txt
          pip install flake8 black

      - name: Run code quality checks
        run: |
          black --check .
          flake8 --max-line-length=88 --extend-ignore=E203 --exclude=.git,__pycache__,migrations,.venv,venv .

      - name: Run Django tests
        env:
          DJANGO_SECRET_KEY: "ci-test-secret-key"
          DEBUG: "True"
        run: |
          python manage.py check
          python manage.py test

  deploy:
    needs: test
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'
    runs-on: ubuntu-latest

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Set up Fly.io
        uses: superfly/flyctl-actions/setup-flyctl@master

      - name: Deploy to Fly.io
        env:
          FLY_API_TOKEN: ${{ secrets.FLY_API_TOKEN }}
        run: flyctl deploy --remote-only
```

A few details in this workflow save hours of debugging:

- Splitting `test` and `deploy` lets every pull request run checks without deploying, while pushes to `main` deploy only after `test` passes.
- `concurrency` with `cancel-in-progress: false` stops back-to-back pushes to `main` from racing each other on Fly.io without killing an active deploy halfway through.
- `flake8` defaults to 79-character lines and disagrees with `black` on slice spacing (`E203`), and it also flags generated Django migration files. Passing `--max-line-length=88 --extend-ignore=E203` and excluding `migrations` keeps both tools in sync.
- The test step sets a dummy `DJANGO_SECRET_KEY` and `DEBUG: "True"` so `settings.py` can boot cleanly in CI. If your tests rely on PostgreSQL features instead of SQLite (like `ArrayField`, `JSONB` queries, or `django-tenants`), add a `postgres` service container to the `test` job and pass a local test `DATABASE_URL` in `env`.

## Step 6: Trigger the workflow

Commit and push your changes to `main`:

```bash
git add Dockerfile .dockerignore fly.toml .github/workflows/deploy.yml
git commit -m "Add GitHub Actions CI/CD pipeline for Fly.io"
git push origin main
```

Open the Actions tab in your GitHub repository to watch the `test` job run, followed by the remote Docker build and deploy to Fly.io.

## Step 7: How automatic database migrations work

Because `fly.toml` already includes `release_command = "python manage.py migrate --noinput"` under `[deploy]`, Fly.io runs your migrations automatically on every deploy.

Fly boots a temporary machine with your new container image and your production Fly secrets, runs `migrate --noinput`, and only routes live traffic to the new release after that command exits with status `0`. If a migration fails, Fly aborts the deploy and keeps your previous version online.

Avoid running `flyctl ssh console -C "python manage.py migrate"` in a separate GitHub Actions job after deploy. Doing it after deploy leaves a window where new code serves traffic against an unmigrated schema, and any job that forgets `actions/checkout@v4` or `-a your-app-name` fails because `flyctl` cannot find your app. Keep `flyctl ssh console` for one-off manual tasks:

```bash
flyctl ssh console -a your-app-name -C "python manage.py createsuperuser"
```

## Step 8: Optional staging environment

If you want a separate staging app, do not run `fly launch` again in the same directory after creating the app, because `fly launch` overwrites your production `fly.toml` and fails if the app name already exists.

Create the staging app directly instead:

```bash
fly apps create myapp-staging
```

Copy `fly.toml` to `fly.staging.toml` and change the app name at the top:

```toml
app = "myapp-staging"
```

Set your staging secrets and generate a separate deploy token scoped to staging:

```bash
fly secrets set -a myapp-staging \
  DJANGO_SECRET_KEY='replace-with-staging-secret-key' \
  DEBUG='False' \
  DATABASE_URL='postgresql://user:password@staging-host:5432/dbname'

fly tokens create deploy -a myapp-staging -x 999999h
```

Store that token as `FLY_API_TOKEN_STAGING` in GitHub Secrets, then duplicate `.github/workflows/deploy.yml` to `.github/workflows/deploy-staging.yml` targeting the `staging` branch:

```yaml
on:
  push:
    branches:
      - staging
```

In `deploy-staging.yml`, update the `deploy` job condition to `refs/heads/staging`, pass `--config fly.staging.toml`, and use `FLY_API_TOKEN_STAGING`:

```yaml
  deploy:
    needs: test
    if: github.ref == 'refs/heads/staging' && github.event_name == 'push'
    runs-on: ubuntu-latest

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Set up Fly.io
        uses: superfly/flyctl-actions/setup-flyctl@master

      - name: Deploy to Fly.io staging
        env:
          FLY_API_TOKEN: ${{ secrets.FLY_API_TOKEN_STAGING }}
        run: flyctl deploy --config fly.staging.toml --remote-only
```

If you forget `--config fly.staging.toml`, `flyctl` reads `fly.toml` and deploys your `staging` branch straight to production.

## Step 9: Extra CI checks as the app grows

Once the base pipeline is working, you can add `pytest-django` for tests and `bandit` for static security checks:

```bash
pip install pytest pytest-django bandit
pytest --ds=projectname.settings
bandit -r . -x ./.venv,./venv
```

Pass `--ds=projectname.settings` (or set `DJANGO_SETTINGS_MODULE` in `pytest.ini` or `pyproject.toml`) so `pytest-django` knows which settings module to load. Exclude your virtual environment folders in `bandit` so it scans your project instead of third-party packages.

If you want faster lint steps later, you can also replace `black`, `flake8`, and `isort` with `ruff` (`ruff check .` and `ruff format --check .`).

## Step 10: Monitor logs and roll back bad deploys

Tail live production logs from your terminal:

```bash
fly logs
```

Fly.io keeps your previous release images. To roll back, list recent releases with the `--image` flag so you get the full image reference, then redeploy the last known good image:

```bash
fly releases --image
fly deploy --image registry.fly.io/your-app-name:deployment-01EXAMPLE
```

Plain `fly releases` without `--image` hides the image tag, so include the flag when rolling back. Keep in mind that `fly deploy --image` only reverts the container image. It does not revert `fly.toml` changes or undo destructive database migrations, so keep schema changes backwards-compatible whenever you can.

With automated tests, linting, migrations, and remote Docker builds wired into GitHub Actions, pushing to `main` handles the whole release loop from start to finish. Next up, [Lesson 6: Multi-Tenant SaaS with django-tenants](/courses/django-saas-foundations/lesson-06-how-to-use-django-for-multi-tenant-saas/) covers isolating customer data across PostgreSQL schemas.
