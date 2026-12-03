---
title: "The $5 Fly.io Stack: Deploying Django and Vue for Indie Founders"
description: "How I run full-stack Django and Vue apps for $5/month using Fly.io, Docker, and PostgreSQL."
pubDate: "Oct 23 2025"
heroImage: "/CyberPunkLogo2.jpg"
tags: ["flyio", "django", "vue", "docker", "hosting"]
---

## Hosting on a budget

When I went full-time freelancing, I did not have a corporate cloud budget to burn. AWS bills were hard to predict, and Heroku was phasing out its free tier. I needed a host that stayed affordable and did not eat up half my week in setup.

I landed on Fly.io. Today I run full Django and Vue apps there for about $5/month.

## Why Fly.io works well for indie developers

### 1. Simple global deployments

Fly.io deploys straight from the command line to regions around the world. You pick where you want your app to run so requests stay close to your users.

### 2. Docker-first by design

If your app runs in Docker locally, it runs on Fly.io. You get reproducible builds without writing a pile of platform-specific glue code.

### 3. Built-in PostgreSQL

Fly includes Postgres deployment right inside the CLI. You can spin up a database and scale it when you need to without wrestling with AWS VPCs and security groups.

### 4. Built for small teams

The CLI and dashboard stay simple. Instead of clicking through fifty IAM menus, you configure a `fly.toml` file, deploy, and get back to writing code.

### 5. Predictable pricing

Small VMs fit inside the low-usage tier, and $5/month covers most early-stage indie apps. You pay for the compute you run instead of a bloated baseline bill.

## My $5 deployment workflow

### Step 1: Build a Dockerfile

Every project I deploy starts with a straightforward Dockerfile:

```dockerfile
FROM python:3.12
WORKDIR /app
COPY . .
RUN pip install -r requirements.txt
CMD ["gunicorn", "core.wsgi:application", "--bind", "0.0.0.0:8080"]
```

### Step 2: Initialize Fly

```bash
fly launch
```

Pick your region, set your environment variables, and Fly generates the initial config for you.

### Step 3: Add PostgreSQL

```bash
fly postgres create
```

Then pull the connection string into your Django settings:

```python
DATABASE_URL = os.getenv("DATABASE_URL")
```

### Step 4: Deploy the frontend

Build your Vue app, then either serve the compiled assets through Django's static files or host them on a second Fly app.

### Step 5: Monitor and scale

Fly gives you built-in metrics and scaling controls out of the box. For an early SaaS, one small VM is usually plenty until real traffic shows up.

## Ship more, spend less

Infrastructure should not eat your margins before you even have paying customers. Keeping your hosting bill around $5/month stretches your runway and lets you launch and test more ideas without worrying about cloud costs.

If you want help setting up a low-cost deployment stack for your own app, check out my [services](/services/).
