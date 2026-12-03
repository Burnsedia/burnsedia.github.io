---
title: "BulkPost 2.0: Turning My Twitter Bot Into an Agentic AI Social Media System"
description: "How I am rebuilding my old BulkPost Django app into an open-source, self-hosted agentic AI that plans, writes, posts, and learns across social platforms, starting with an 81-line cron Twitter bot."
pubDate: "Dec 9 2025"
heroImage: "/CyberPunkLogo2.jpg"
tags: ["ai agents", "automation", "bulkpost", "django", "self-hosted"]
---

## Rebuilding an old idea with new tools

Years ago, I built a Django app called BulkPost to schedule social media posts. You queued up posts, set a schedule, and it pushed them out. It worked fine, though it could not adapt on its own.

Later, I built a small Twitter bot that could post, reply, and generate content automatically. Watching that run made me realize BulkPost could do a lot more than fire off static queues. It could plan content, read engagement numbers, and adjust what it posts over time.

Now I am rebuilding BulkPost as an open-source, self-hosted AI automation engine for developers and creators who want to stay active online without spending hours every day managing social feeds.

## What makes BulkPost 2.0 different

### Modular agent architecture

BulkPost 2.0 splits the work across four specialized agents:

- Planner agent to build content calendars
- Writer agent to draft posts in your tone
- Analyst agent to read engagement metrics
- Engagement agent to handle replies to comments and DMs

Each agent talks through a shared registry, which makes it straightforward to swap models (OpenAI, Ollama, Claude, or Mistral) per task.

### Django, Celery, and PydanticAI backend

The backend is event-driven. Agents run asynchronously through Celery and communicate over Django REST APIs. PydanticAI gives every agent a typed prompt schema so outputs stay structured instead of turning into unpredictable text blobs.

### Self-hosted first, cloud when needed

I still start every project on a single VPS because the monthly cost is predictable and I control the whole stack. When a project needs more capacity, I push the same Docker containers to Fly.io for load balancing and edge deployment.

### Learning from engagement

Agents read back likes, replies, and click-throughs from published posts and feed those numbers into future planning runs. Over time, the queue shifts toward formats and topics that actually get responses.

### Multi-platform and open source

Twitter (X) is first, with LinkedIn, Mastodon, and Instagram next on the list. The posting layer is API-agnostic, and the whole codebase stays open source so anyone can fork, self-host, and extend it.

## Testing growth strategies with an 81-line bot

Before wiring full multi-agent behavior into BulkPost, I test posting ideas with a single-file, roughly 81-line Python Twitter bot triggered by cron.

Here is what the tiny bot tests:

- Content cadence: 3 to 10 posts per day versus 1 post per day
- Format mix: text-only posts, image plus caption, and 2 to 4 tweet micro-threads
- Topic rotation: code tips, indie dev stories, case studies, and CTAs
- Reply-first strategy: thoughtful replies to mid-tier accounts with 1k to 50k followers
- Hashtag minimalism: 0 or 1 niche tag, with no hashtag stuffing
- Posting windows: local-time bursts around 8 to 10am, 12 to 2pm, and 6 to 8pm

Minimal file layout:

```text
bots/
  twitter81.py        # ~81 lines; posts, optionally replies, logs metrics
  prompts/
    seeds.txt         # topic seeds (one per line)
```

Cron setup (runs every 2 hours and 40 minutes, 12 posts per day):

```text
# Edit with: crontab -e
# This schedule posts 12 times per day (every 160 minutes)
*/160 * * * * /usr/bin/env bash -lc 'cd /home/twitterbot/bots && /usr/bin/python3 bot.py >> twitter81.log 2>&1'
```

On each run, the script loads one topic seed, generates a post format (text, image plus text, or mini-thread) via a configured model API, and publishes through the Twitter API (v2 or v1.1 endpoints). It can also pick one relevant tweet to reply to using a keyword and account filter, log the timestamp, type, likes, replies, and URL locally, and exit so cron handles the next cycle.

Running a script this small gives me fast feedback. Patterns that beat baseline engagement move straight into BulkPost's planner as promoted patterns.

Even a plain CSV is enough to track results:

- Columns: `post_type, hour_local, likes, replies, profile_clicks, link_clicks`
- 7-day moving averages per content type
- Win conditions (for example, more than 1.5x baseline engagement) to promote a pattern

## The rebuild plan

### Step 1: Modernize the old codebase

Audit the original Django project, keep the models, auth, and Celery config that still hold up, and strip out the rest. Add `.env` support and a Docker Compose setup.

### Step 2: Integrate the Twitter bot

Turn the 81-line bot into the first posting service by wrapping its logic in a Django task. Feed winning formats from the bot logs into BulkPost queues automatically.

### Step 3: Add the AI agents

Use PydanticAI to define `planner_agent.py`, `writer_agent.py`, and `analyst_agent.py`, managed through a small registry:

```python
class AgentRegistry:
    def __init__(self):
        self.agents = {}

    def register(self, name, agent):
        self.agents[name] = agent

    def run(self, name, *args, **kwargs):
        return self.agents[name].execute(*args, **kwargs)
```

### Step 4: Build the frontend dashboard

Build a clean dashboard in Vue.js or Astro plus Vue with a queue view, analytics graphs, AI activity logs, and manual overrides for scheduled posts.

### Step 5: Deploy and iterate

Run Postgres, Redis, and the API on a low-cost VPS to keep full control early on, then scale API and Celery workers on Fly.io when traffic justifies it.

## Why build it self-hosted

I want an AI social media engine that developers, founders, and creators can run on their own server without getting locked into another monthly SaaS subscription. BulkPost 2.0 will stay open source and self-hostable so you own the code, the prompts, and the data.

If you want to build custom AI automation or self-hosted tools for your own business, you can [schedule a 15-minute call](https://calendly.com/baileyburnsed/15min) or look through [my services](/services/).
