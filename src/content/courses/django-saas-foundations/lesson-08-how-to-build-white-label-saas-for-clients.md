---
title: "How to Build White-Label SaaS for Clients"
description: "Build a reusable Django and Vue codebase that you can configure, brand, and deploy for multiple clients without starting from scratch."
seoTitle: "Build White-Label SaaS for Clients with Django"
seoDescription: "Architect a reusable white-label Django SaaS core you can brand, configure, and deploy on Fly.io for clients without rebuilding shared infrastructure."
pubDate: "2025-10-23"
lesson: 8
heroImage: "/CyberPunkLogo2.jpg"
tags: ["saas", "white-label", "business", "freelance", "tutorial"]
faq:
  - question: "What is white-label SaaS for freelance developers?"
    answer: "It is a reusable core application you own that can be rebranded, configured, and deployed for multiple clients without rebuilding shared infrastructure each time."
  - question: "How do you keep client branding separate in a white-label codebase?"
    answer: "Store client domains, logos, theme colors, and feature flags in per-client environment variables or database config while keeping shared application code in one core repository."
---

Most freelance developers build every client app from scratch and repeat the same auth, billing, and deployment work on every contract. A white-label SaaS core breaks that cycle and turns your work into a repeatable system.

## What white-label SaaS means

White-label SaaS means maintaining one core codebase that you configure and deploy for multiple clients. You keep ownership of the underlying software, and clients pay for a hosted, branded product on their own domain. Think of it like WordPress themes, applied to full-stack business apps.

In [Lesson 6](/courses/django-saas-foundations/lesson-06-how-to-use-django-for-multi-tenant-saas/), we used `django-tenants` to isolate customers inside one shared PostgreSQL database with separate schemas. White-label deployments take isolation one step further: each client gets their own Fly.io app, database, secrets, and custom domain built from the same versioned repository. That separation makes sense when clients need strict data boundaries, custom CMS integrations, or independent release timing.

## The stack I use

I run my white-label client builds on the same stack I use for my own apps:

- Django and Django REST Framework for the backend API and admin panel
- Vue 3, Astro, and Tailwind CSS for the frontend and marketing site
- PostgreSQL for application data
- Docker Compose for local development and Fly.io for production hosting
- GitHub Actions and n8n for deployments, provisioning, and onboarding

Once the base template and automation scripts are in place, spinning up and configuring a new client instance takes under an hour.

## Step-by-step workflow

### 1. Start with one production base template

Build one base repository that already handles login, payments, roles, and analytics. Keep client copy, logos, and domain names out of this repository. Every bug fix or security patch you merge into the base repo carries over to every client running on it.

### 2. Separate configuration and branding from code

Move everything that changes per client into environment variables or database settings: app name, domain, logo URL, primary color, and support email.

Two Django and Vue details matter here. First, Django checks `ALLOWED_HOSTS`, `CSRF_TRUSTED_ORIGINS`, and `CORS_ALLOWED_ORIGINS` against the incoming host and origin. If you forget to parameterize those per client, the custom domain will fail with `400 Bad Request` (`DisallowedHost`) or CORS errors. Second, Vite bakes `import.meta.env.VITE_*` values into the JavaScript bundle at build time, so they are public and fixed until you rebuild.

Keep secrets strictly on the backend, and serve public branding settings from Django:

```python
# core/settings.py
import os


def env_list(name: str, default: str = "") -> list[str]:
    raw = os.environ.get(name, default)
    return [item.strip() for item in raw.split(",") if item.strip()]


SECRET_KEY = os.environ["DJANGO_SECRET_KEY"]
DEBUG = os.environ.get("DEBUG", "False").lower() == "true"

ALLOWED_HOSTS = env_list("ALLOWED_HOSTS", "localhost,127.0.0.1")
CSRF_TRUSTED_ORIGINS = env_list("CSRF_TRUSTED_ORIGINS")
CORS_ALLOWED_ORIGINS = env_list("CORS_ALLOWED_ORIGINS")

BRANDING = {
    "app_name": os.environ.get("BRAND_NAME", "Core SaaS"),
    "logo_url": os.environ.get("BRAND_LOGO_URL", "/static/logo.svg"),
    "primary_color": os.environ.get("BRAND_PRIMARY_COLOR", "#0ea5e9"),
    "support_email": os.environ.get("BRAND_SUPPORT_EMAIL", "support@example.com"),
}
```

Expose only `settings.BRANDING` through a public read-only DRF endpoint so the Vue login page can load the client's logo and theme before a user signs in:

```python
# core/views.py
from django.conf import settings
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response


@api_view(["GET"])
@permission_classes([AllowAny])
def client_config(request):
    return Response(settings.BRANDING)
```

Wire it up in `urls.py` with `path("api/config/", client_config, name="client-config")`, then load it at startup in Vue 3 using `import.meta.env.VITE_API_URL`:

```vue
<script setup>
import { onMounted, ref } from "vue";

const brand = ref({
  app_name: "Core SaaS",
  logo_url: "/logo.svg",
  primary_color: "#0ea5e9",
});

onMounted(async () => {
  const apiUrl = import.meta.env.VITE_API_URL;
  const response = await fetch(`${apiUrl}/api/config/`);
  if (response.ok) {
    brand.value = await response.json();
    document.title = brand.value.app_name;
    document.documentElement.style.setProperty(
      "--brand-primary",
      brand.value.primary_color
    );
  }
});
</script>
```

### 3. Automate local setup and Fly.io provisioning

Use Docker Compose (`docker compose up`) for local development so Django and PostgreSQL start together on your machine. In production, Fly.io does not deploy `docker-compose.yml` directly. It builds an image from your `Dockerfile` and runs each client app with its own `fly.toml`, PostgreSQL database, and runtime secrets.

Store a non-secret `fly.toml` per client in a `clients/` directory (for example, `clients/acme.fly.toml`):

```toml
app = "acme-app"
primary_region = "iad"

[build]
  dockerfile = "Dockerfile"

[deploy]
  release_command = "python manage.py migrate --noinput"

[http_service]
  internal_port = 8000
  force_https = true
  auto_stop_machines = "stop"
  auto_start_machines = true
  min_machines_running = 1
```

From the repository root, create the client app, attach or set its PostgreSQL `DATABASE_URL`, set its secrets, and deploy using `.` as the build context so Fly.io picks up the root `Dockerfile`:

```bash
fly apps create acme-app

fly secrets set --app acme-app \
  DJANGO_SECRET_KEY="replace-with-a-random-secret" \
  DEBUG="False" \
  DATABASE_URL="postgresql://user:password@host:5432/acme_db" \
  ALLOWED_HOSTS="app.acme.com,acme-app.fly.dev" \
  CSRF_TRUSTED_ORIGINS="https://app.acme.com" \
  CORS_ALLOWED_ORIGINS="https://app.acme.com" \
  BRAND_NAME="Acme Portal" \
  BRAND_PRIMARY_COLOR="#2563eb"

fly deploy . --config clients/acme.fly.toml --remote-only
```

Because `release_command` runs `python manage.py migrate --noinput`, Fly.io applies pending Django migrations automatically before routing traffic to the new release.

### 4. Offer pluggable CMS options

Clients almost always want to edit marketing copy or blog posts on their own. Give them a short list of tested options: Wagtail if they want page editing right inside Django, Ghost for a dedicated publishing admin, or a headless CMS connected over REST or GraphQL to your Astro or Vue frontend.

### 5. Roll out updates with GitHub Actions

Skip maintaining separate Git forks per client, and never push updates across client apps with `rsync`. Separate forks drift apart until every security fix becomes a merge conflict, and raw `rsync` bypasses Git history, skips your test suite, and leaves Django migrations unrun.

Deploy tagged releases from your main repository to every client Fly.io app using GitHub Actions, building on the workflow from [Lesson 5](/courses/django-saas-foundations/lesson-05-django-ci-cd-pipeline-with-github-actions/):

```yaml
# .github/workflows/deploy-clients.yml
name: Deploy white-label clients

on:
  workflow_dispatch:
  push:
    tags:
      - "v*"

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.11"
      - run: pip install -r requirements.txt
      - name: Run test suite
        env:
          DJANGO_SECRET_KEY: "ci-test-secret"
          DEBUG: "True"
        run: python manage.py test

  deploy:
    needs: test
    runs-on: ubuntu-latest
    strategy:
      fail-fast: false
      matrix:
        client: [acme, globex]
    steps:
      - uses: actions/checkout@v4
      - uses: superfly/flyctl-actions/setup-flyctl@master
      - name: Deploy client instance
        env:
          FLY_API_TOKEN: ${{ secrets.FLY_API_TOKEN }}
        run: flyctl deploy . --config clients/${{ matrix.client }}.fly.toml --remote-only
```

This setup uses a shared org-level `FLY_API_TOKEN` for apps inside one Fly organization. If clients live in separate Fly organizations or you want tighter blast-radius limits, assign a dedicated deploy token per client with GitHub Environments. When a client genuinely needs custom code that does not fit behind config flags, install your core repo as a versioned Python package or track it as an upstream Git remote and bring in updates through reviewed pull requests.

## Why this works for clients

Clients rarely care whether you wrote their login screen yesterday. They care about shipping working software on a predictable schedule and budget.

- MVPs ship in weeks because the auth, billing, and deployment plumbing already runs in production.
- Bug fixes and security updates apply consistently across deployments.
- Pricing stays predictable. I use the same flat $4K/month rate from my [Unlimited Dev Partner](/services/unlimited-dev/) plan so there are no surprise hourly bills.
- Small teams get production Django, Vue, and Flutter engineering without enterprise agency overhead.

## Projects built on this foundation

Three apps I shipped from the same core Django API template:

- Virtue Tracker, an Eisenhower-matrix project manager built with Django and Vue
- NerdTime, an AI-assisted issue tracker rebranded for client use
- Edudate, a dating app for educators running on the same base backend

All three skipped weeks of repetitive auth, API, and hosting setup because the shared core was already working.

## Lessons from running client instances

Put your energy into one base codebase and keep refining it. Spreading yourself across ten one-off builds leaves you maintaining ten different stacks. Reusing the backend saves you weeks of work, while giving each client their own domain, branding, and clean settings builds trust in the finished product.

Document every provisioning and onboarding script the first time you write it, because you will run it again for the next client. Treat CI/CD and automated migrations as mandatory from day one. Once you have three or four live client apps, manual deploys break down fast.

## Wrapping up

White-label SaaS works when you treat client delivery as a repeatable engineering system: one tested Django and Vue core, clean separation between code and per-client configuration, and automated Fly.io rollouts with migrations built in.

Next, in [Lesson 9](/courses/django-saas-foundations/lesson-09-how-to-turn-your-github-into-a-lead-magnet/), we will cover how to turn your public GitHub repositories and starter templates into inbound client leads.
