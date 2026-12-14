---
title: "How I Automated Most of My Solo Business on One Linux VPS"
description: "How I replaced a pile of monthly SaaS tools with 12 self-hosted Hermes agents, three Kanban boards, SQLite, and Google Drive sync on a single VPS."
seoTitle: "How I Automated My Solo Business on One Linux VPS with Hermes"
seoDescription: "Inside my self-hosted VPS setup: 12 Hermes agents, 3 Kanban boards, automated lead verification, inbox triage, SEO refreshes, and Google Docs sync."
pubDate: "2026-12-12"
heroImage: "/CyberPunkLogo2.jpg"
tags: ["ai-agents", "automation", "self-hosted", "hermes", "solo-agency"]
faq:
  - question: "Does running 12 self-hosted AI agents require expensive monthly API bills?"
    answer: "No. Deterministic Python scripts handle lead harvesting, DNS and SMTP verification, nightly backups, and Google Drive syncing with zero LLM tokens, while agent turns run on free-tier OpenCode Go models with automatic fallback on one Linux VPS."
  - question: "Why use SQLite and Google Sheets instead of a paid CRM?"
    answer: "SQLite provides fast local state with zero rate limits or per-seat SaaS fees, and syncing active rows to Google Sheets every 15 minutes provides a clean visual interface for filtering leads and tracking daily outreach."
  - question: "Can this self-hosted Hermes setup work for local service businesses and small teams?"
    answer: "Yes. The same private VPS architecture runs inbox triage, lead qualification, call prep, and operational reporting for law firms, dental clinics, CPA offices, property managers, and home service companies without exposing client data to cloud SaaS."
---

Running a [one-developer agency](/blog/the-one-developer-agency-model/) works well for client delivery, until the administrative overhead piles up around it. Between finding leads, verifying contact emails, writing follow-ups, triaging Gmail, checking Search Console, watching competitor pricing, monitoring client servers, and logging receipts for taxes, it is easy to lose half the week before writing a line of client code.

Most founders solve that by subscribing to five or six separate SaaS platforms (Apollo, Instantly, Zapier, Make, Notion, a CRM, an uptime monitor) and still spending mornings gluing them together. I went the opposite direction and moved the bulk of my daily business operations onto a single Linux VPS running 12 specialized Hermes agents across three Kanban boards.

No new SaaS subscriptions were added, every agent routes through free-tier models for background work, and all external client emails still wait in Gmail Drafts for a final human check.

## How the system is organized

Instead of one overloaded chatbot prompt trying to do everything, the work is split across three isolated Kanban boards backed by SQLite databases and token-free Python scripts:

| Kanban Board | Specialist Agents | Automated Jobs | Human Gate |
| :--- | :--- | :--- | :--- |
| `lead-swarm` | `lead-finder`, `lead-verifier`, `cold-emailer` | Twice-daily lead discovery, DNS/SMTP verification, 0 to 100 scoring, warmed outreach, bounce/reply sync | Bounce circuit breaker + live Google Sheets tracker |
| `seo-geo-swarm` | `seo-strategist`, `geo-writer`, `seo-editor-qa`, `geo-distributor` | Daily tech briefs, comparison guides, Git-based devlogs, GSC page-2 refreshes, Astro build checks | Personal deep dives and case studies stay PR-gated |
| `biz-ops-swarm` | `deal-closer`, `growth-analyst`, `client-ops`, `exec-admin` | Morning inbox triage, Calendly call prep, SOW proposals, competitor radar, client SSL/uptime checks, Friday expense logging | External client emails stay in Gmail Drafts |

Every recurring timer is a small, zero-token cron script. The script handles deterministic work (scraping, SQLite bookkeeping, DNS checks, API pulls) and only creates a Kanban card for an AI agent when actual reasoning or writing is needed.

I also connected my local Hermes Desktop app to the VPS over SSH so I can open all three boards on my laptop, drop a one-line request into the Triage column, and watch the decomposer expand the spec and assign it to the right specialist automatically.

## Outbound lead generation and the Rule of 100

I wanted a steady pipeline across all three of my core offers without paying monthly seat fees to data brokers:

1. Local brick-and-mortar SMBs (plumbing, HVAC, roofing, electrical, dental clinics, law firms, CPA offices, property management) for private [AI agent setups](/services/ai-agent-setup/).
2. Early-stage SaaS and AI-built apps from public GitHub Next.js, Supabase, and Stripe repositories for [IronSource security audits](/services/ironsource-audit/).
3. Newly launched software startups from Show HN for [Unlimited Dev retainers](/services/unlimited-dev/).

Twice a day (6:30 AM and 1:30 PM EST), a Python script rotates across 120 US metro and niche markets via public OpenStreetMap data alongside Show HN and GitHub search. It skips franchises, government domains, placeholder emails, and unreachable websites, then runs a fast site scrape plus DNS MX and SMTP deliverability checks with a hard 20-second timeout per domain.

Clean, verified leads flow into SQLite and automatically sync into a multi-tab Google Sheet (`Burnsedia Leads Tracker`) with three live views:

- `Sheet1` for the full active lead list sorted by status and fit score.
- `Ready_To_Sell` containing only verified, deliverable leads with detected tech stack signals and public source URLs.
- `Rule_Of_100` tracking a 100-day daily streak of cold emails sent, follow-ups, leads verified, content published, replies, and calls booked.

On the sending side, I built a multi-inbox Hostinger SMTP and IMAP rotator in Python. Each secondary mailbox is capped at 20 to 25 emails per day and ramps up over 14 days so my primary domain stays clean. Touch 2 and Touch 3 follow-ups stay pinned to the exact same mailbox and thread, any individual inbox that crosses a 4% bounce rate pauses on its own, and warm replies forward straight to my main Gmail.

## Inbound SEO, devlogs, and Search Console refreshes

The `seo-geo-swarm` board runs a four-step assembly line: research and topic selection, drafting, editorial QA with a full `npm run build` check, and multi-channel syndication.

Routine formats like daily tech briefs, glossary guides, software integration guides, and anonymized industry benchmarks (calculated directly from aggregate counts in my lead scans with zero company names or personal data) merge automatically once linting and the Astro production build pass. High-authority personal posts, cost breakdowns, and case studies like this one stay open as GitHub pull requests so I can edit them directly before publishing.

Every Monday morning, `growth-analyst` queries Google Search Console for the past 28 days, updates a weekly CEO Scorecard Google Sheet, and automatically queues refresh briefs for any blog post sitting in positions 5 through 20 with impressions that could move onto page one.

## Back-office business admin

The quietest time savers live on `biz-ops-swarm`:

- Weekday morning inbox triage (7:30 AM EST): scans recent Gmail threads, ignores automated newsletters, creates up to three Google Tasks for real action items, stages Gmail Draft replies for routine emails, and sends one short priority brief.
- Calendly polling (every 30 minutes on weekdays): detects new discovery bookings, stops any cold follow-ups to that prospect immediately, and emails a one-page pre-call dossier.
- Ghost-deal, renewal, and testimonial watch (10:00 AM EST weekdays): flags warm leads or proposals quiet for five or more days, checks upcoming retainer renewals or unpaid Stripe invoice alerts, and triggers a 14-day testimonial draft after a client goes live. If zero items are due, the script exits silently using zero LLM tokens.
- Competitor pricing radar (Tuesdays 8:30 AM EST): snapshots pricing pages and headlines across direct AI agent and automation competitors, records diffs in SQLite, publishes a Google Doc watch report, and queues counter-comparison topics when positioning shifts.
- Daily client uptime and SSL monitor (7:00 AM EST): checks HTTP status, response time, and TLS certificate expiration every day, alerts immediately if a site drops or a certificate falls under 14 days, and drafts monthly proof-of-value reports on the first of the month.
- Friday tax receipt logger (5:00 PM EST): scans Gmail for hosting, domain, API, and software receipts and appends them to a tax expense Google Sheet.
- Nightly database backups (3:00 AM EST): uses SQLite's native online backup API to snapshot all six databases plus non-secret configs into compressed tarballs with 14-day rolling retention, explicitly excluding `.env` and mailbox credential files.

Every 15 minutes, one final token-free sync script mirrors completed Kanban summaries, attached reports, SOW proposals, spreadsheets, and blog articles into an organized `Burnsedia Swarms/` folder tree inside Google Drive.

## Guardrails that keep automation safe

Full autonomy fails fast when you skip guardrails. Four rules keep this system predictable:

1. External client emails default to Drafts (`BIZ_OPS_EMAIL_MODE=draft`). Proposals, onboarding kits, invoice reminders, and inbox replies wait in Gmail Drafts until I review and click send.
2. Hard caps and circuit breakers govern outbound volume. Cold emails respect business hours, daily warmup caps, automatic opt-out suppression, and bounce-rate shutdowns.
3. Deterministic code does the heavy lifting. Python handles scraping, database locks, DNS lookups, backups, and Google Drive deduplication via SHA-256 hashes; models only write copy, analyze diffs, or summarize threads.
4. Secrets stay out of logs and backups. Credentials stay in `chmod 600` files on the VPS and never enter Git repositories, Google Drive, or nightly tarballs.

## What still stays human

Automation handles discovery, drafting, monitoring, and bookkeeping. I still handle discovery calls, final scope decisions, reviewing proposals, proofreading personal engineering write-ups, and writing production client software. That split keeps the business personal where trust matters while cutting out hours of repetitive clicking every day.

## Frequently asked questions

### Does this require expensive API bills every month?
No. Deterministic scripts handle harvesting, verification, backups, and Drive syncing with zero LLM tokens. Agent turns run on free-tier OpenCode Go models with automatic fallback, and the whole system lives on one standard Linux VPS.

### Why use SQLite and Google Sheets instead of a paid CRM?
SQLite gives fast, reliable local state with zero rate limits or monthly seat fees, and syncing active rows to Google Sheets every 15 minutes gives a visual, filterable interface whenever I want to inspect leads or hand off a clean spreadsheet.

### Can this same setup run for a small business or local service team?
Yes. The exact same self-hosted Hermes pattern works for law firms, clinics, CPA offices, property managers, and home service companies that want inbox triage, lead qualification, and operational reporting on their own private server.

If you want a private, self-hosted Hermes agent stack built for your team without leaking client data into third-party cloud tools, see the flat-rate setup packages at [baileyburnsed.dev/services/ai-agent-setup](/services/ai-agent-setup/).
