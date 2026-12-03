---
title: "The AI Agent Stack for Solo Developers"
description: "How solo developers can scale their output with a practical AI agent stack that automates marketing, content, and client workflows without hiring a team."
pubDate: "Dec 17 2025"
heroImage: "/CyberPunkLogo2.jpg"
tags: ["ai", "agents", "automation", "solo dev", "django"]
---

## How I started replacing busywork with agents

I used to spend half my day on tasks that had nothing to do with writing code: marketing, replying to DMs, drafting posts, managing leads, and publishing updates.

To get some of that time back, I wrote a small Twitter bot. It was 81 lines of Python that posted my notes every two hours and forty minutes. That script eventually grew into an agentic AI setup that handles my content, analytics, and client outreach automatically.

Building that system made one thing clear: small automation pipelines let a solo developer get far more done without adding headcount.

## What powers my agent stack

This is the stack running my personal automation and BulkPost 2.0.

### 1. PydanticAI for structured outputs

I use PydanticAI to define strict schemas for every agent call. Instead of parsing messy markdown or guessing whether a model followed formatting instructions, every response comes back typed, validated, and ready to pass to the next step in the pipeline.

### 2. Django as the control center

Each agent runs inside a Django service backed by Celery tasks and Postgres. Requests come in through a Django API, get handed off to a background worker running the agent, save their output in Postgres, and trigger outbound updates to social APIs or internal dashboards. Keeping everything in Django gives me one codebase, one admin panel, and one place to inspect logs when something fails.

### 3. BulkPost for marketing automation

BulkPost started as a basic scheduling tool and grew into an AI-driven social workflow. It plans daily topics, writes captions, publishes 12 times a day on a cron schedule, tracks engagement, and adjusts future drafts based on what performs well.

Four focused agents split the work:

- Planner agent for topic selection
- Writer agent for tone and drafting
- Analyst agent for reading engagement data
- Reply agent for handling follower responses

### 4. Cron and a VPS for steady execution

I keep deployment simple. Locally, everything runs in Docker so I can test tasks safely. In production, a VPS runs cron jobs every 160 minutes to trigger scheduled posts and background checks. That gives me 12 consistent posts a day without manually opening a social app.

### 5. Ollama, OpenAI, and the PydanticAI bridge

For local development and private inference, I run Ollama. For production tasks where output quality matters most, I call OpenAI. Because PydanticAI sits in front of both with the same interface, swapping models takes a single config change. Splitting drafts onto a local model and refinement onto a hosted model keeps API bills low while keeping the writing from sounding repetitive.

## How to build your own agent stack

### Step 1: Start with one annoying task

Pick a single repetitive chore, like posting updates, sending follow-ups, or summarizing Slack messages. Write one plain Python script that handles it end to end before thinking about multi-agent orchestration.

### Step 2: Wrap it in Django

Move that script into a Django API endpoint or Celery task. Once you have a database, task queue, and logging in place, adding a second or third agent takes a fraction of the time.

### Step 3: Add PydanticAI for predictable responses

Define typed output schemas for every prompt. Validated outputs stop small formatting quirks from silently breaking downstream code.

### Step 4: Deploy on a cheap VPS

Skip complex cloud setups at the start. A $5/month VPS handles cron jobs, Docker containers, and low-volume agent tasks without breaking a sweat.

### Step 5: Move to Fly.io when you outgrow one box

Once the workflows are stable and you need better uptime or distributed workers, deploy the same Docker containers to Fly.io.

## Keep the stack small and useful

I would rather maintain a tight set of scripts and services than manage a 10-person team. The automation handles repetitive chores so I can stay focused on shipping software.

A few habits that kept this setup reliable:

- Give every agent a narrow job, clear limits, and a metric you can check.
- Prioritize consistency over clever prompts.
- Stick to boring infrastructure like Cron, Docker, and Django so debugging stays fast.
- Use PydanticAI to turn loose model calls into predictable production code.

If you want to build an AI agent workflow for your SaaS, marketing, or client operations, you can [schedule a 15-minute Zoom call](https://calendly.com/baileyburnsed/15min) or check out my [AI agent setup service](/services/ai-agent-setup/).
