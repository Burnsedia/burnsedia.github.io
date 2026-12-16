---
title: "How I Cut a Production SaaS Cloud Bill From $1,220/Month to $6.99 (99.4%)"
description: "A real production SaaS teardown: $1,220/month managed cloud stack moved to a $6.99/month private VPS with the same push-to-deploy pipeline. Line-item math, migration playbook, honest trade-offs."
seoTitle: "Cut a Cloud Bill From $1,220 to $6.99: Real SaaS Case Study"
seoDescription: "A production SaaS cut its hosting from $1,220/mo to $6.99/mo on a private VPS. Real line-item math, migration playbook, and the honest trade-offs."
pubDate: "2026-12-16"
heroImage: "/opensourcesoftware-preview.png"
tags: ["cloud costs", "self-hosting", "saas", "devops", "case study", "vps"]
schema: "article"
faq:
  - question: "How much can a small SaaS actually save by leaving managed cloud hosting?"
    answer: "In this case, 99.4%: $1,220 a month down to $6.99, because the workload fit on one VPS and the managed stack was charging for elasticity the app never used. Published comparisons run 80% to 99% (Misar 89%, an AWS migration 99.1%, a Heroku to Kamal move about 97%). The savings scale with how predictable your traffic is. Spiky, auto-scaling workloads save less."
  - question: "Is a $7/month VPS enough for a production app with real users?"
    answer: "For this workload, yes. The replacement box is 2 vCPU, 8 GB RAM, 100 GB NVMe, 8 TB bandwidth at $6.99 a month, and it handled a live client SaaS with real paying users. The same box was sized to absorb up to 10,000 daily users before needing an upgrade. The ceiling is not the CPU, it is that one box has no failover. When uptime becomes a contract term, you add a second node or go back to managed."
  - question: "What breaks when you move off Heroku, Vercel, or Fly.io to self-hosting?"
    answer: "Four things, usually. Managed Postgres becomes a container you back up yourself. Automatic TLS becomes a Caddy or Nginx config you own. Preview environments and platform CI disappear and get replaced by GitHub Actions. Horizontal auto-scaling disappears entirely. None of these are hard, but all of them become your job, and the platform support ticket button goes away with them."
  - question: "How do you keep push-to-deploy deployments on a self-hosted VPS?"
    answer: "Keep the trigger, change the executor. GitHub stays where deploys start: push to main, GitHub Actions builds a Docker image, pushes it to a registry, then SSHes to the VPS and restarts the container (Watchtower can do the pull automatically on a schedule). The developer experience is identical to Heroku git push or a Vercel deploy. Only the infrastructure underneath changed."
  - question: "When is self-hosting a bad idea for a SaaS product?"
    answer: "Three cases. Compliance-heavy workloads (HIPAA, SOC 2, PCI) where managed providers offer certifications and audit trails you would have to rebuild. Teams with zero engineer anywhere near the stack, because a broken box at 2am needs someone who can SSH in. And apps with genuine daily traffic spikes that need horizontal auto-scaling, because a single VPS cannot grow sideways. For everyone else with predictable traffic, the math usually favors self-hosting."
  - question: "What does it cost to have a senior engineer do this migration for you?"
    answer: "A migration like this is a few days of senior engineering work: inventory, containerize, CI/CD, cut over, decommission. My [Unlimited Dev](/services/unlimited-dev/) partnership is $4,000 a month flat, async on Trello, month to month with zero lock-in, and capped at 2 active clients. If you want the assessment first, the [IronSource audit](/services/ironsource-audit/) starts at $750 with a 48 to 72 hour turnaround and tells you exactly what your stack would take."
---

**TL;DR:** A production client SaaS ran on a $1,220/month managed cloud stack. We moved it to a $6.99/month private VPS: 2 vCPU, 8 GB RAM, 100 GB NVMe, 8 TB bandwidth. Same GitHub Actions push-to-deploy pipeline, same shipping speed, 99.4% less spend. Below is the full line-item teardown, migration playbook, and the trade-offs.

## The bill that broke the budget

The client is a real production SaaS. Paying customers, real uptime expectations, a small team shipping weekly. The stack lived on managed cloud infrastructure, and the monthly dashboard looked like this:

| Line item (managed cloud) | What it actually was | $/mo |
|---|---|---|
| Managed app hosting | Platform running the API and web app 24/7 | $640 |
| Managed Postgres | One database instance, single region | $320 |
| Bandwidth and egress | Traffic over the included allowance | $140 |
| Preview environments | One preview per pull request | $80 |
| CI minutes | Platform-hosted build minutes | $40 |
| **Total** | | **$1,220** |

Fewer than 100 daily users. Under 100. The app was not big. The *pricing model* was big. Every line item charged for elasticity, redundancy, and platform convenience that this workload never touched. That is the whole story in one sentence: they were paying enterprise-grade bills for a workload that fit on one machine.

## Why managed cloud pricing stops making sense at this size

Managed platforms bundle three things into every dollar: the compute, the elasticity around the compute, and the operations layer (managed databases, auto TLS, preview environments, support). Early on, that bundle is worth it. You have no engineers, so you buy convenience.

The break point comes when your traffic becomes predictable and small enough to fit on one box. At that point you are paying for the elasticity you do not use and the ops layer you can replace with a weekend of setup.

Do the per-unit math on the actual numbers above:

- The managed Postgres line worked out to roughly **$160 per GB of RAM per month** (single instance, $320 for 2 GB).
- The replacement VPS gave **8 GB of RAM for $6.99 total**, under $0.90 per GB, with CPU, NVMe disk, and 8 TB bandwidth included.
- Same ratio on compute: the platform hosted the app on capacity that a 2 vCPU box handles fine, at 50 to 90 times the VPS rate per unit of RAM and bandwidth.

That gap is not a promotion. It is what unbundled pricing looks like when you stop buying things you do not need. CloudZero's own cost research makes the same point from the vendor-neutral side: most cloud waste comes from overprovisioned and unused capacity, not from the sticker price of any single service ([cloudzero.com/blog/reduce-cloud-costs](https://www.cloudzero.com/blog/reduce-cloud-costs/)).

## The $6.99 target stack

The replacement is deliberately boring:

| Component | Spec | Cost |
|---|---|---|
| VPS | 2 vCPU, 8 GB RAM, 100 GB NVMe SSD, 8 TB bandwidth | $6.99/mo |
| App runtime | Docker Compose (API + web + Postgres containers) | $0 |
| Deploy pipeline | GitHub Actions (free tier for private repos) | $0 |
| Container updates | Watchtower pulls new images automatically | $0 |
| TLS | Caddy container, automatic Let's Encrypt certs | $0 |
| **Total** | | **$6.99/mo** |

One box, five containers, one pipeline. No managed services, no per-minute meters, no surprise line items. The invoice is a flat $6.99 and nothing else.

## The migration playbook (step by step)

This is the numbered version I hand to founders who want to brief their engineer:

1. **Inventory every line item.** Open the billing dashboard, screenshot everything, and tag each line as "compute I use," "elasticity I do not use," or "ops convenience I can replace." The bill becomes a spec sheet.
2. **Containerize the app.** Dockerfile for the app, docker-compose for app plus Postgres plus Caddy. No platform-specific magic left in the code. If it only runs on the old platform, it is not done.
3. **Stand up CI/CD first, not last.** GitHub Actions builds and pushes the image on every merge to main, then deploys to the VPS. You want the pipeline proven on the new target *before* any production traffic moves.
4. **Take a real backup and test the restore.** Dump Postgres, download the dump, restore it into a scratch container. An untested backup is a rumor, not a backup.
5. **Cut over with DNS, not a big bang.** Point the domain at the VPS during a low-traffic window, keep the old stack warm for 48 hours as a rollback, verify logs and error rates on both sides.
6. **Watch one full deploy cycle.** Ship a real change through the new pipeline and watch it land. That is the moment you confirm shipping speed survived the move.
7. **Decommission deliberately.** Cancel the old stack only after a full week of clean logs. Then delete the preview environments and the egress alarms you no longer need.

Total elapsed time for a workload this size: days, not months. The riskiest step is 5, and the tested backup from step 4 is what makes it safe.

## Before/after: the full table

The citable centerpiece. Same app, same team, same shipping cadence:

| Line item | Managed cloud ($/mo) | Self-hosted ($/mo) | Savings |
|---|---|---|---|
| App hosting | $640 | included in VPS | 100% |
| Database | $320 | Postgres container, same VPS | 100% |
| Bandwidth/egress | $140 | 8 TB included | 100% |
| Preview environments | $80 | GitHub Actions runners | 100% |
| CI minutes | $40 | GitHub Actions free tier | 100% |
| VPS itself | $0 | $6.99 | n/a |
| **Total** | **$1,220** | **$6.99** | **99.4%** |

Deploy speed did not change. Push to main, GitHub Actions builds, the container updates, the site is live in about two minutes. The team did not give up shipping velocity to save money, and that is the part most cost-cutting stories get wrong.

For context against published cases, this is the largest verified reduction in the set I could confirm:

| Case study | Before | After | Cut |
|---|---|---|---|
| This teardown (production client SaaS) | $1,220/mo | $6.99/mo | 99.4% |
| [AWS to self-hosted, Indie Hackers](https://www.indiehackers.com/post/numbers/a-saas-founder-self-hosted-and-cut-his-aws-bill-from-7-800-to-68-a-month-5J7ENJrF8RHqJYp4jqTD) | $7,800/mo | $68/mo | ~99.1% |
| [Heroku to Kamal, Salman Mehar](https://salmanmehar.com/case-study/heroku-to-kamal) | ~$4,000/yr | ~$120/yr | ~97% |
| [Misar infrastructure cut](https://www.misar.io/blogs/how-we-cut-our-saas-infrastructure-bill-by-89-without-losing-zero-downtime-deploys) | n/a | n/a | 89%, zero-downtime deploys kept |
| [Fly.io to Hetzner via Coolify, Gazar](https://gazar.dev/devops/moving-off-fly-io-to-hetzner-vps-coolify) | n/a | n/a | ~80% |

Every one of those stories follows the same shape: predictable workload, managed premium, one box. The [Encore comparison of Heroku and Fly.io](https://encore.dev/articles/heroku-vs-flyio) is useful here too, because it shows the managed-platform pricing tiers that create the premium in the first place.

## Push-to-deploy survived the move

This is the code that kept the developer experience identical. docker-compose on the VPS:

```yaml
# docker-compose.yml on the VPS
services:
  app:
    image: ghcr.io/your-org/your-app:latest
    ports: ["80:80", "443:443"]
    depends_on: [db]
    deploy:
      replicas: 1
  db:
    image: postgres:16
    volumes: ["pgdata:/var/lib/postgresql/data"]
  watchtower:
    image: containrrr/watchtower
    volumes: ["/var/run/docker.sock:/var/run/docker.sock"]
    command: --interval 300 --cleanup
volumes:
  pgdata:
```

And the pipeline side, the part that replaces `git push heroku master`:

```yaml
# .github/workflows/deploy.yml
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: docker build -t ghcr.io/your-org/your-app:${{ github.sha }} .
      - run: docker push ghcr.io/your-org/your-app:${{ github.sha }}
      - name: Deploy to VPS
        run: |
          ssh deploy@vps "cd /opt/app && docker compose pull app && docker compose up -d app"
        env:
          SSH_KEY: ${{ secrets.VPS_SSH_KEY }}
```

Push to main. Image built, pushed, pulled on the box, container restarted. Watchtower handles the schedule, the workflow handles the trigger, and nobody on the team learns a new deploy ritual. If you want the how-to version of the underlying stack, I wrote it up in [the $5 VPS stack that scales to the cloud](/blog/the-5-dollar-vps-stack-that-scales-to-the-cloud/) and [the $5 fly.io stack](/blog/5-dollar-flyio-stack/).

## What we gave up (honest trade-offs)

Savings are real. So is the list of what left the building:

- **No managed HA or failover.** One box means one failure domain. The fix is a second node and a load balancer, which adds cost and complexity the old stack handled invisibly.
- **Backups are your job now.** The nightly pg_dump cron and the offsite copy are part of the contract with yourself.
- **Alerting and monitoring are your job now.** Uptime checks, disk alerts, log shipping. None of it is hard, all of it is yours.
- **One box to patch.** OS updates, container updates, certificate renewals. Boring, but boring is the job.
- **No support ticket button.** When something breaks, there is no vendor dashboard to open. There is a terminal.

The trade in one line: you traded $1,213 a month for a handful of ops responsibilities you now own. For a team with one comfortable engineer, that trade is easy. For everyone else, keep reading.

## When this move is a bad idea

I do this for a living and I still tell people not to do it when:

- **The workload is compliance-heavy.** HIPAA, SOC 2, PCI. Managed providers sell certifications and audit trails. Rebuilding those yourself costs more than the bill you were trying to cut.
- **No engineer is anywhere near the stack.** If nobody can SSH in and read a log at 2am, a VPS is a liability, not a saving.
- **The app genuinely auto-scales daily.** Flash-sale spikes, unpredictable viral traffic, anything that needs to grow sideways in minutes. A single VPS cannot do that, and pretending otherwise sets you up for an outage.

Predictable traffic, small team, at least one engineer who is comfortable on Linux: do the move. Anything else: the managed bill is the price of not having ops, and that can be the right price.

## What this means for your bill

If your SaaS is doing under a few thousand dollars of monthly infrastructure spend for a workload that fits on one box, you are almost certainly overpaying by an order of magnitude. Run the inventory in step 1. Tag every line item. The bill tells you which category you are in within an hour.

I'm Bailey Burnsed, an Atlanta-based systems engineer and PyATL co-organizer. I do this kind of rescue work async, and the same teardown that cut this client's bill 99.4% is in my [services](/services/) lineup.

Two ways to put it to work:

- **[Unlimited Dev Partner](/services/unlimited-dev/):** $4,000 a month flat for a dedicated senior onshore engineer, async on Trello, no recurring status calls, month to month, zero lock-in. Capped at 2 active clients total, so if the fit is right, it is right fast.
- **[IronSource audit](/services/ironsource-audit/):** starts at $750, 48 to 72 hour async turnaround, line-by-line review of your repo and stack. If the audit says your app is ready to move, the findings credit straight toward the migration work.

Already have the numbers and want a second opinion? [Book a 15-minute intro call](https://calendly.com/baileyburnsed/15min) and get a fixed price for your workload. Everything after that runs async.

Sources read December 16, 2026: [Salman Mehar, Heroku to Kamal case study](https://salmanmehar.com/case-study/heroku-to-kamal), [Misar, 89% infrastructure cut](https://www.misar.io/blogs/how-we-cut-our-saas-infrastructure-bill-by-89-without-losing-zero-downtime-deploys), [Gazar, Fly.io to Hetzner with Coolify](https://gazar.dev/devops/moving-off-fly-io-to-hetzner-vps-coolify), [Indie Hackers, AWS $7,800 to $68](https://www.indiehackers.com/post/numbers/a-saas-founder-self-hosted-and-cut-his-aws-bill-from-7-800-to-68-a-month-5J7ENJrF8RHqJYp4jqTD), [CloudZero, reduce cloud costs](https://www.cloudzero.com/blog/reduce-cloud-costs/), [Encore, Heroku vs Fly.io](https://encore.dev/articles/heroku-vs-flyio). Related: [Case Study: Saving Over 99% by Migrating from Public Cloud to Private Cloud](/blog/CaseStudy-PrivateCloud-AI-Update/).