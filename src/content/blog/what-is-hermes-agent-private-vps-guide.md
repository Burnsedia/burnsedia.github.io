---
title: "What Is Hermes Agent? The Private Linux VPS Setup That Actually Holds Up"
description: "Hermes Agent is Nous Research's MIT-licensed agent harness, not a model. What it is, what a private VPS needs, and the three decisions that make it safe."
seoTitle: "What Is Hermes Agent? Safe Private VPS Setup (2026)"
seoDescription: "Hermes Agent is Nous Research's MIT-licensed AI agent. What it is, plus a safe private VPS setup: non-root user, Docker sandbox, allowlisted chat, spend caps."
pubDate: "2026-12-21"
heroImage: "/opensourcesoftware-preview.png"
tags: ["hermes agent", "nous research", "self-hosted ai", "linux vps", "docker sandbox", "ai agents", "open source ai"]
schema: "article"
faq:
  - question: "What is Hermes Agent by Nous Research?"
    answer: "Hermes Agent is an open source AI agent from Nous Research, released under the MIT license. It is a harness, not a model: it gives an LLM instructions, tools, memory, skills, and orchestration so it can act on your machine. You run it yourself on a laptop, a VPS, or a sandbox, and it can reach you through Telegram, Discord, Slack, and other chat platforms via its gateway. Because it is MIT-licensed, you can host it, modify it, and keep your data on your own server."
  - question: "How much RAM does a Hermes Agent VPS need?"
    answer: "The docs publish no official RAM figure. Independent hosting guides in December 2026 estimate 2 vCPU and 4 GB RAM for an API-backed agent plus the gateway, and more headroom if you enable Playwright browser automation. Two hard numbers do matter: your configured model must serve at least 64K tokens of context or Hermes rejects it at startup, and the Docker sandbox backend defaults to a 5,120 MB memory limit, which is larger than a 4 GB VPS has. Lower container_memory if the sandbox runs on a small box."
  - question: "Is it safe to run an AI agent on my business server?"
    answer: "Not safe by default. Hermes's own security guidance treats the operating system as the only boundary against an adversarial model, and dangerous-command checks are skipped on container backends. Safe is something you configure: run it as a dedicated non-root user, put shell commands in a Docker sandbox, allowlist who can message the bot, keep inbound ports closed behind long polling, and set provider spend caps. If the agent touches client data, give it its own server rather than sharing one with your other services."
  - question: "Can Hermes Agent run 24/7 and message me on Telegram or Discord?"
    answer: "Yes. That is the gateway's job. One background process connects your chat platforms, manages sessions, and ticks a cron scheduler every 60 seconds for due jobs. Connect a bot with hermes gateway setup, allowlist your numeric platform ID so strangers cannot drive it, then install it as a service with hermes gateway install plus sudo loginctl enable-linger so it survives logout and reboot. Telegram and Discord use long polling, so you do not need to open an inbound port. SSH stays the only open port on the VPS."
  - question: "What does self-hosting Hermes Agent cost per month?"
    answer: "The software is free under the MIT license. You pay for three things: the VPS (small Hetzner-class boxes run about $5 to $7 per month, more for 4 GB), model tokens from whichever provider you configure, and any paid search or tool APIs. Token spend is the variable that decides the bill, which is why hard spend caps come before go-live. Nous Portal is an optional subscription for Nous-hosted models and tools: Plus is $20 per month, Super $100, Ultra $200. It is not required, and it is not a Burnsedia offer."
  - question: "Should I deploy Hermes myself or hire someone to set it up?"
    answer: "Deploying it yourself is reasonable if you already run Linux servers and enjoy the debugging. Hire help if the agent is going to touch client data, run unattended, or answer at 2 a.m. and nobody on your team owns the box. Burnsedia's Production AI Agent Setup is $1,500 one-time for the Starter VPS (3 business days, 1 live workflow, 30-day warranty) or $2,500 one-time for the Production Stack (5 business days, up to 3 live workflows, backups and alerts). Managed Upkeep is $750 per month if you want someone else to patch, tune, and add one new workflow a month. All of it runs async through Trello and email, with no recurring calls."
---

Hermes Agent is an open source AI agent from Nous Research, MIT-licensed, that you self-host. It is a harness, not a model: it wraps whichever LLM you configure with tools, memory, skills, and a chat gateway. A Linux VPS is the right home when it must answer at 2 a.m. or hold client documents a public chatbot should never see.

The definition is the easy half. The hard half is the three decisions that turn a working demo into a box you can leave running: where its commands execute, who is allowed to message it, and what it is allowed to spend. I run a multi-agent Hermes swarm on one Linux VPS for Burnsedia, so the setup below is the one I actually operate, not the one that looks good in a diagram.

## What Hermes Agent actually is (and what it is not)

It is an autonomous agent framework built by Nous Research. It runs in a terminal, a desktop app, a web dashboard, and over a dozen messaging platforms. The docs and source are at [hermes-agent.nousresearch.com/docs](https://hermes-agent.nousresearch.com/docs) and [github.com/NousResearch/hermes-agent](https://github.com/NousResearch/hermes-agent).

It is not a model. It ships no weights. It calls whichever inference provider you configure, from OpenRouter to Anthropic to a local model, which is why VPS sizing depends on whether inference runs on the box or over an API.

It is not a chatbot wrapper or an IDE copilot either. The difference is what it can do between messages: read files, run shell commands, call APIs, search the web, spawn subagents, and schedule its own future runs.

The "self-improving" label means something specific. The agent's own files change as it works. It writes SKILL.md procedures, curates memory, and patches skills during use. The model weights never change. If someone tells you the model "learned" your business, that is the harness storing notes, not the model training.

Memory is bounded by design. MEMORY.md holds roughly 2,200 characters and USER.md roughly 1,375, with full-text search over past sessions for everything else. On a small business box that cap is a feature: the agent cannot quietly accumulate a novel of stale context.

## Laptop, Docker, or VPS: pick the place first

| Where it runs | What you get | What it costs you |
|---|---|---|
| Your laptop | Fastest to try, zero server bill | Sleeps, loses Wi-Fi, drops scheduled jobs, dies when you close the lid |
| VPS, native install | Always-on gateway, cron delivery, full control | You own OS updates, firewall, service supervision, backups |
| VPS, Docker | Isolation between agent and host, reproducible | One more layer to debug for browser tools and volume mounts |
| Managed hosting | Someone else maintains the runtime | Less control over runtime version and where data lives |

The decision is not really about the agent. It is about whether the work must happen when you are not looking. If the answer is yes, it belongs on a server. A $5 box that stays awake beats a laptop that does not.

One-click marketplace images exist too, including on [DigitalOcean](https://docs.digitalocean.com/products/marketplace/catalog/hermes-agent), and hosting providers sell preconfigured VPS plans. Those are fine if maintaining Linux is the part you want to avoid. Just know the guide you are reading was written by someone selling the server.

## What a private Hermes VPS actually needs

- **CPU and RAM.** No official published number. Independent guides put an API-backed agent plus gateway at 2 vCPU and 4 GB RAM, with more headroom for browser automation. Treat those as estimates, because they are.
- **Context floor.** The configured model must serve at least 64K tokens of context or Hermes rejects it at startup. A cheap model with a small window will fail before you ever chat with it.
- **Disk.** Leave 20 GB or more once Chromium and the sandbox image land.
- **Docker Engine** from Docker's apt repo if you want the sandbox backend. Not the snap.
- **Ubuntu 24.04 LTS** is the common target. Debian 12 behaves the same way.

Version numbers move fast. Host guides written in December 2026 referenced v1.0.6 while this machine runs v1.0.3 (2026.9.24) installed from git. Run `hermes --version` on your own box instead of trusting any blog, including this one.

## The install, in the order that avoids redoing it

First, create a dedicated non-root user. Hermes's own security guidance says never run the gateway as root, and that is not paranoia: the agent executes commands, and root means every command is a root command.

Second, install the basics as that user's system packages: git, curl, tar, libatomic1 (Node needs it on glibc), then Docker Engine, then add the user to the docker group.

Third, run the installer as that user:

```bash
curl -fsSL https://hermesagent.com/install.sh | bash
source ~/.bashrc
```

The installer brings its own Python through uv, plus Node.js, ripgrep, and ffmpeg.

Fourth, configure it. `hermes setup` runs the wizard, `hermes setup --portal` gets one OAuth that covers a model plus the Tool Gateway tools, and `hermes doctor` checks the install. Settings go in `~/.hermes/config.yaml` and secrets only in `~/.hermes/.env`. Change settings with `hermes config set`, never by hand-editing the YAML: one bad indent breaks the running gateway.

## The three decisions that make it safe

| Decision | Safe default | If you skip it |
|---|---|---|
| User it runs as | Dedicated non-root user | Gateway runs with full root on the host |
| Where commands run | `terminal.backend: docker` | Shell commands hit the host directly |
| Who can message it | Numeric allowlist, long polling | Any stranger who finds your bot can drive your agent |
| Spend | Provider spend caps plus `skills.write_approval` | Runaway tokens, unreviewed self-written skills |
| Persistence | systemd service plus linger | Agent dies on logout, cron jobs silently stop |
| Backups | Copy `~/.hermes` off the box | One disk failure loses keys, memory, and skills |

**1. Where its commands run.** The default local backend means shell commands execute straight on the server. Set the Docker backend instead, and size the container to the box:

```yaml
terminal:
  backend: docker
  container_memory: 2048   # MB; default is 5120, too big for a 4 GB VPS
  container_persistent: true
```

The 5,120 MB default is the trap. On a 4 GB VPS the sandbox can request more memory than the machine has.

**2. Who can message it.** Run `hermes gateway setup`, connect your platform, and allowlist your numeric platform ID, for example your Telegram user ID. Do not allowlist by username: usernames change hands, numeric IDs do not. Long polling means zero inbound ports. SSH is the only port the VPS needs open.

**3. What it can spend.** Set provider spend caps before go-live. Turn on `skills.write_approval` so a skill drafted at 3 a.m. waits in `pending/skills` until you run `/skills approve`. A chatty agent without a cap can outspend the VPS by orders of magnitude in a week.

Then make it survive a reboot:

```bash
hermes gateway install
sudo loginctl enable-linger <user>
journalctl --user -u hermes-gateway -f
```

Finally, back up `~/.hermes`. That directory holds keys, config, sessions, memories, skills, and cron jobs. The image holds no state, so the directory is the business.

## What self-hosting actually costs

| Line item | Typical | Notes |
|---|---|---|
| VPS | $5 to $7/mo small, more for 4 GB | Hetzner-class pricing, varies by provider |
| Model tokens | Variable | The bill that matters. Set caps. |
| Search or tool APIs | Optional | Only if you enable them |
| Nous Portal | $20 / $100 / $200 per month | Optional, for Nous-hosted models and tools |

The software itself is free. The cost of a private agent is the cost of the model calls plus the box plus your attention. That last line is the one people forget when they compare it to a $20 chatbot subscription.

## The mistakes I see on real boxes

- Running as root because the install was easier. The gateway should never be root.
- Forgetting that docker group membership is close to root on that host. That is another reason the agent gets its own server.
- Exposing the dashboard or gateway port to the internet without auth. Keep it behind SSH or a private network.
- No spend cap, then a chatty agent burns more on tokens in a week than the VPS costs in a year.
- Treating agent memory as the system of record. Your CRM is the record. Memory is a cache.

## What this looks like in production

I run a multi-agent Hermes swarm on a single Linux VPS for Burnsedia: lead sourcing, verification, outreach drafts, SEO briefs, uptime checks, and inbox triage across several Kanban boards. The gateway here is a systemd system unit, running today with about 2 GB of resident memory for the whole multiplexed gateway.

The honest evidence is not the architecture diagram. It is [how I cut my AI agent swarm from 118.6M tokens a week](/blog/how-i-cut-my-ai-agent-swarm-from-118m-tokens-a-week/), including the HTTP 400 failover deadlock that froze four root tasks at 2 a.m. and the routing matrix that fixed it. Non-retryable upstream errors are what kill agent fleets, not prompt quality.

For the business side, [the true cost of a private AI agent for a small business](/blog/true-cost-private-ai-agent-small-business-2026/) covers when owning the stack beats buying seats, [how I automated my solo business on one VPS](/blog/how-i-automated-my-solo-business-on-one-vps/) is the deployment story, and [Hermes vs OpenClaw vs n8n](/blog/hermes-vs-openclaw-vs-n8n-2026/) covers which runtime belongs on a business network.

## The short version

If you are technical and want to learn the box, install it yourself, run it as a non-root user, sandbox the terminal in Docker, allowlist your chat ID, and set a spend cap before you connect a real model key.

If the agent is going to run your inbox or touch client documents and nobody on your team owns Linux, that is exactly the job I do. The [Production AI Agent Setup](/services/ai-agent-setup/) is $1,500 one-time for the Starter VPS (3 business days, 1 live workflow, 30-day warranty) or $2,500 one-time for the Production Stack (5 business days, up to 3 live workflows, backups and alerts), with $750 per month Managed Upkeep if you want it maintained. Everything runs async through Trello and email: you get a written handover, not a recurring meeting. If your AI-built app needs a security review before it goes near production, the [IronSource Audit](/services/ironsource-audit/) starts at $750 flat with a 48 to 72 hour turnaround.

I am Bailey Burnsed, an Atlanta AI systems engineer and PyATL co-organizer. I build private, self-hosted production AI systems for Atlanta and Southeast businesses. No hype, just shipped.
