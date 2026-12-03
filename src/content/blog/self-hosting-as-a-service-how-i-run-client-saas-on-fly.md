---
title: "Self-Hosting as a Service: How I Run Client SaaS on Fly.io"
description: "How I combine Docker, Django, and Fly.io to build white-label SaaS apps that clients fully own while keeping hosting costs low."
pubDate: "Dec 16 2025"
heroImage: "/CyberPunkLogo2.jpg"
tags: ["fly-io", "docker", "django", "devops", "self-hosting"]
---

## Why I stopped relying on big cloud lock-in

When I started freelancing, I deployed client apps across AWS, Firebase, Vercel, and Render. They were convenient at first, until clients needed strict data privacy, direct control over their servers, or predictable monthly bills.

I moved my client stack to Fly.io with Docker and Django. Instead of trapping clients inside proprietary cloud services, I set up infrastructure they own outright. It stays fast, easy to manage, and ready to scale globally without needing a dedicated DevOps team.

## Why self-hosted SaaS works for clients

### 1. Full client ownership

Each client gets their own Fly.io app, database, and custom domain. There is no shared multi-tenant database or mystery server setup. They control their own data and can export or move it whenever they want.

### 2. Predictable hosting costs

Running instances at $5 to $10/month per app lets small businesses grow without getting hit by surprise cloud bills. They pay for the compute they use instead of inflated enterprise tiers.

### 3. One consistent stack everywhere

Every client deployment uses the same core setup:

- Django and Django REST Framework for the backend
- Vue.js or Astro for the frontend
- PostgreSQL or LiteFS for storage
- Docker so local builds match production

If the containers run cleanly on my laptop, they run the exact same way in production.

### 4. Global scaling in minutes

Fly.io runs Docker containers close to your users across its edge regions. Adding capacity or new regions takes two commands:

```bash
fly scale count 3
fly regions add iad ord lhr
```

You get multi-region deployment without managing Kubernetes clusters or hiring an infrastructure team.

### 5. Open-source codebases with no lock-in

Every client gets an open-source codebase they can host on Fly.io, a standard VPS, or their own hardware. My job is handling the build and setup so owning that stack is painless.

## My deployment workflow

### Step 1: Local Docker build

Every project starts as a Dockerized Django and Vue stack:

```bash
docker-compose up --build
```

Once everything builds and passes locally, it is ready to deploy.

### Step 2: Launch on Fly.io

```bash
fly launch --name myapp --region atl
fly deploy
```

Fly detects the Dockerfile, provisions the app and database, sets up SSL certificates, and deploys the container automatically.

### Step 3: Manage environment variables

I keep secrets and environment settings structured in `.env.production`:

```bash
DATABASE_URL=postgres://...
DJANGO_SECRET_KEY=...
FLY_APP_NAME=myapp
```

Keeping configuration out of the codebase makes moving between hosts straightforward and keeps credentials safe.

### Step 4: Automate deploys with GitHub Actions

Each client repository ships with a GitHub Actions workflow:

```yaml
on: [push]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: fly deploy --remote-only
```

When code gets pushed to the repo, GitHub builds it and triggers a Fly deployment automatically with no manual steps.

### Step 5: Monitoring and backups

Fly's built-in logs, health checks, and snapshot backups cover baseline reliability. For error tracking and uptime alerts, I add Sentry and an Uptime Kuma container.

## Example: moving a local MVP to multi-region SaaS

One client started out with a simple Django MVP running on my VPS. Once their traffic grew, I moved the app over to Fly.io in under an hour with zero code rewrites and no downtime:

```bash
fly launch
fly deploy
```

After the migration, they had a self-hosted SaaS running across three regions with Dockerized CI/CD, an isolated database per tenant, and zero dependence on AWS or third-party SaaS vendors.

## Lessons from running this model

- Start small on a single VPS, then move to Fly.io when traffic justifies it.
- Containerize everything with Docker so migrating providers stays simple.
- Hand clients infrastructure they own outright so they are never stuck with a single vendor.
- Simple infrastructure beats complex cloud setups 90% of the time.

If you want a white-label SaaS built on open-source infrastructure with zero vendor lock-in, [schedule a 15-minute Zoom call](https://calendly.com/baileyburnsed/15min) or [start a 30-day development plan](/services/unlimited-dev/).
