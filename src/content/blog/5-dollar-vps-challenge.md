---
title: "The $5 Cloud + VPS Stack: Running Indie SaaS on Fly.io and Bare Metal"
description: "How I start on a $5 VPS with Docker Compose and Watchtower, then move the same container to Fly.io when traffic grows."
pubDate: "Oct 15 2025"
heroImage: "/CyberPunkLogo2.jpg"
tags: ["vps", "flyio", "docker", "devops", "hosting"]
---

## Starting on a VPS before moving to the edge

I start almost every new project on a $5 VPS from Hetzner, Linode, or Vultr. It is cheap and gives me full root access. Everything runs inside Docker Compose, built once and pushed to GitHub Container Registry (GHCR).

To avoid manual SSH sessions and `git pull` routines on the server, I run Watchtower alongside my stack. When I push a new Docker image, Watchtower pulls it and redeploys the container automatically.

## Why I still start on a VPS

### 1. Full control

A VPS gives you root access and no vendor lock-in. It handles the stateful pieces well:

- PostgreSQL and Redis
- Celery or other background workers
- Cron jobs and backup scripts
- Reverse proxies like Nginx or Caddy

### 2. Self-updating containers

I run Watchtower so containers stay current on their own:

```bash
docker run -d \
  --name watchtower \
  -v /var/run/docker.sock:/var/run/docker.sock \
  containrrr/watchtower \
  --cleanup --interval 300
```

Once that is running, pushing a new image to GHCR updates the VPS within five minutes with no manual work.

### 3. Simple Docker Compose setup

```bash
docker compose up -d
```

You do not need a complicated CI/CD pipeline to get started. Compose brings the stack up, and Watchtower keeps the images fresh.

## When Fly.io enters the picture

I stay on the single VPS as long as it holds up. It is fast and easy to maintain.

Once CPU usage starts maxing out, latency climbs for distant users, or traffic outgrows a single box, I bring in Fly.io. Because the app is already packaged as a Docker image in GHCR, I do not rebuild anything. I deploy that exact same image to Fly.io for horizontal scaling and multi-region reach.

### Deploying the same image

```bash
fly launch
fly deploy --image ghcr.io/username/app:latest
```

Fly.io handles SSL, load balancing, and regional routing automatically, turning the same container into an edge layer closer to users.

### Managing the data layer

For small side projects, I often keep PostgreSQL in a local container on the VPS so everything stays inside the $5 budget.

Once an app starts getting real usage, I move the database to a Fly.io Managed Database or Neon for hosted Postgres. Both handle automated backups and high availability so I am not babysitting disk storage myself.

```bash
fly secrets set DATABASE_URL="postgres://user:pass@<fly-db-host>:5432/app"
```

With the database managed separately, app containers can scale across regions without coupling state to a single server.

## Architecture and cost

| Layer | Platform | Role | Cost |
| --- | --- | --- | --- |
| VPS | Hetzner / Linode | Databases, Redis, workers, reverse proxy | $5 to $6/mo |
| Fly.io | Global edge | Scaling API and frontend containers | Free to $5/mo |
| GHCR | Container registry | Image hosting | Free |

Total monthly cost stays under $10/month, updates happen automatically, and you only add Fly.io once your VPS needs the help.

## How the pieces fit together

- The VPS gives you full root control and cheap persistence for databases and workers.
- Watchtower handles container updates automatically every five minutes.
- Fly.io takes the same container image when you need multi-region scale.

Build the image once, push it to GHCR, and let Watchtower keep the VPS updated until traffic justifies scaling out on Fly.io. If you want help setting up a hybrid stack like this for your SaaS or internal app, take a look at my [services](/services/).
