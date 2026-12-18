---
title: "This Week in Tech, Dec 12-18: Agents Got Cheap, the Supply Chain Got Expensive"
description: "Two parallel tracks this week. AI agents got dramatically cheaper and more autonomous while the supply chain broke in public: a kernel root exploit, a HashiCorp CI breach, a Vite credential implant, and a Redis token leak."
seoTitle: "This Week in Tech Dec 12-18: Agents Get Cheap"
seoDescription: "Mistral 5 open weights and OpenAI Skydive cut agent costs, while Dirty Wrap, a HashiCorp CI breach, and a Vite credential implant hit the supply chain."
pubDate: "2026-12-18"
heroImage: "/opensourcesoftware-preview.png"
tags: ["weekly roundup", "tech news", "mistral 5", "ai agents", "open weights", "dirty wrap", "hashicorp breach", "vite cve", "redis breach", "supply chain security"]
schema: "article"
faq:
  - question: "Should I move my AI agent from a big API to a self-hosted open-weight model like Mistral 5?"
    answer: "It comes down to volume and data sensitivity. Open weights at this price point make self-hosting cheaper and local-first less of a compromise, but you still own the GPU, the uptime, and the patching. If client data cannot leave your server, or your token spend is high enough to justify a fixed box, a private VPS with an open-weight model and hard API spend caps is the better trade. For low-volume or experimental work, stay on the API. These are preview prices, so confirm current rates before you budget production spend."
  - question: "What is Dirty Wrap (CVE-2026-145930) and do my VPS or container hosts need patching?"
    answer: "Yes, patch now. Dirty Wrap is a kernel TLS privilege escalation disclosed December 16 that lets any unprivileged user reach root by overwriting the page cache of a file they can only read. It affects every kernel from v4.20 (2018) through v7.4-rc6, has a public exploit, and was confirmed on six major distributions plus container-to-host escapes. Fixed stable kernels shipped December 14: 6.1.195, 6.6.165, 6.12.122, 6.18.68, and 7.3.9. Every VPS, dedicated box, and container host you control should be on one of those versions or later."
  - question: "Is my CI pipeline exposed after the Redis and HashiCorp breaches, and what do I rotate first?"
    answer: "Assume yes until you check. Both incidents started with CI credentials: Redis attackers used compromised GitHub tokens to inject malicious workflows, and HashiCorp exposed internal automation credentials in its own CI. Rotate first: GitHub tokens (reissue fine-grained and repo-scoped), then any signing keys, then cloud credentials stored as CI secrets. Then list every workflow file, diff it against what you committed, and require review on workflow edits via CODEOWNERS."
  - question: "What does OpenAI Skydive computer use mean for automating my business workflows?"
    answer: "Skydive is a real-time computer-use interface in the ChatGPT desktop app for macOS. OpenAI says it is 17x to 26x faster than prior computer use, roughly 2 minutes per OSWorld 2.1 task versus 11 minutes before, at similar accuracy. That matters because desktop automation is where a lot of small-business work actually lives: legacy apps, portals with no API, forms that were never built for machines. The speed makes it viable for real workflows now, but you still want scoped credentials, spend caps, and a human approval step on anything irreversible."
  - question: "How do I audit a vibe-coded or AI-built app before it hits production?"
    answer: "Check the boring failure modes first: hardcoded secrets in client code, missing or fake row-level security, auth that trusts user-editable metadata, and untrusted input concatenated into agent prompts. Those are the patterns AI coding tools ship by default, and they are what this week's Vite credential implant made worse. A line-by-line repo review with a prioritized findings report catches them in 48 to 72 hours. That is exactly what the IronSource Code Quality and Security Audit does."
---

**TL;DR:** Two tracks this week. Agents got cheap: Mistral 5 runs on one GPU at $0.105 per million input tokens, and OpenAI Skydive automates desktop work up to 26x faster. The supply chain got expensive: Dirty Wrap kernel root, a HashiCorp CI breach, a Vite credential implant, and a Redis token leak. Automation spend is falling. Audit spend should be rising.

Two parallel tracks defined this week, and the gap between them is where the risk lives. On one side, AI agents got dramatically cheaper and more autonomous: Mistral previewed open-weight models that run on a single GPU, OpenAI shipped a computer-use interface that claims 17x to 26x speedups, and Anthropic reported running about 43,000 internal agents against about 5,300 employees. On the other side, the plumbing broke in public: a kernel root exploit affecting every distro since 2018, a HashiCorp CI breach that took Terraform down for over a week, a Vite flaw that now delivers an implant stealing AI coding tool credentials, and a Redis CI token leak.

Cheaper models widen what you can automate. Every new automation is one more secret, one more CI pipeline, and one more attack surface to audit. Here is the full scoreboard, then what to do about it.

## The week at a glance

| Story | Date | What changed | Who it hits | Builder action |
| --- | --- | --- | --- | --- |
| Mistral 5 open weights | Dec 17 | Nano runs on one Hopper GPU, Flash scores 40.4 index, preview pricing from $0.105/M input | Anyone building AI agents | Price the open-weight path against your API spend |
| OpenAI Skydive | Dec 14 | Real-time computer use in ChatGPT desktop, claimed 17x to 26x faster | Teams automating desktop work | Pilot on one internal workflow with approval gates |
| Anthropic agent fleet | Reported this week | About 43,000 concurrent internal agents vs about 5,300 employees | Anyone budgeting AI headcount | Treat agent count as infrastructure, not toys |
| Dirty Wrap (CVE-2026-145930) | Disclosed Dec 16 | Kernel TLS root on every kernel from v4.20 to v7.4-rc6, public exploit | Every VPS and container host | Patch to fixed stables now |
| HashiCorp CI breach | Dec 5 to Dec 17 | CI credentials exposed, HCP Terraform suspended, auto-apply disabled | Terraform and HCP users | Re-check auto-approve settings, rotate CI credentials |
| Vite CVE-2026-140097 | CISA KEV Dec 11 | CVSS 9.1 dev server flaw, exploitation now delivers an AI-tool credential implant | Everyone running Vite dev servers | Patch, then audit AI coding tool credentials |
| Redis CI token leak | Dec 14 to Dec 16 | Compromised GitHub tokens, malicious workflows, 8.4 MB of backups pulled | Repo owners with CI tokens | Rotate tokens, diff workflow files |

## Track A: agents got cheap and autonomous

Mistral previewed [Mistral 5 Nano and Mistral 5 Flash](https://mistral.ai/news/mistral-5/) on December 17 under an open-weight license. The sizes are the story. Nano is 95B total parameters with 7B active and runs on a single NVIDIA Hopper GPU. Flash is 422B total with 24B active and scores 40.4 on the Artificial Analysis Intelligence Index, which per Mistral matches the latest DeepSeek, GLM, and Qwen models at a much smaller size. Preview pricing runs $0.105 to $0.21 per million input tokens depending on the model. Both are live on OpenRouter and the Mistral platform.

OpenAI launched [Skydive](https://openai.com/index/meet-skydive/) on December 14, a real-time computer-use interface in the ChatGPT desktop app for macOS. OpenAI says it is 17x to 26x faster than prior computer use, about 2 minutes per OSWorld 2.1 task versus 11 minutes before, at similar accuracy. Those are OpenAI's numbers and you should test them on your own workflow, but the direction is clear: desktop automation just got fast enough to put in front of real work, not just demos.

Then there is the headcount story. [Anthropic reports](https://www.anthropic.com/institute/scaling-agents) that by October 2026 its most-used internal agent platform had about 43,000 agents running at once, up from about 30,000 in August, against about 5,300 employees. That is roughly an 8-to-1 agent-to-human ratio inside a frontier lab. The companies that get this right are not adding 43,000 employees. They are adding agents and treating them like infrastructure: monitored, budgeted, and permissioned.

## Mistral 5 Nano vs Flash: the pricing table

| Model | Total params | Active params | Input /M tokens | Cached input /M | Output /M tokens |
| --- | --- | --- | --- | --- | --- |
| Mistral 5 Nano | 95B | 7B | $0.105 | $0.0125 | $0.30 |
| Mistral 5 Flash | 422B | 24B | $0.21 | $0.025 | $0.60 |

These are preview rates, so confirm current numbers before you budget production spend. The anchor is the 40.4 Artificial Analysis score on Flash: that is the one external number in this release, and it means you can buy frontier-adjacent intelligence at a price where hard API spend caps stop being a theoretical control and start being a rounding error.

If client data cannot leave your server, or your token spend is high enough to justify a fixed box, self-hosting on a private VPS wins. I run that posture for client stacks: agents on a private server with hard API spend caps, not client data shipped to a public endpoint. I have also moved a client stack from $1,220 a month down to $6.99 a month, so I am not naive about what lean really costs. The full cost math is in [self-hosted AI agents vs Zapier and Make](/blog/self-hosted-ai-agents-vs-zapier-make-cost/).

## Track B: the supply chain broke in public

### Dirty Wrap: kernel root for everyone since 2018

[Dirty Wrap (CVE-2026-145930)](https://www.openwall.com/lists/oss-security/2026/12/16/3) is a kernel TLS privilege escalation disclosed December 16. It lets any unprivileged user reach root by overwriting the page cache of a file they can only read. It affects every kernel from v4.20 (2018) through v7.4-rc6. There is a public exploit. Researchers confirmed it on six major distributions plus container-to-host escapes. Fixed stables shipped December 14: 6.1.195, 6.6.165, 6.12.122, 6.18.68, and 7.3.9.

If you run a VPS, a dedicated box, or containers anywhere, that is your weekend. Patch first, verify second. I covered the initial disclosure in the [Dec 17 daily brief](/blog/daily-tech-news-2026-12-17-dirty-wrap-kernel-root-patch-day/).

### HashiCorp: the infrastructure vendor got breached

HashiCorp [confirmed malicious activity](https://discuss.hashicorp.com/t/hcsec-2026-64-security-update-regarding-hashicorp-ci-systems-updated-december-15-2026/78844) on its CI systems on December 5, exposed internal automation credentials, and suspended HCP Terraform. Service was [restored December 15 to 17](https://status.hashicorp.com/incidents/01M9W3KK98B4ENHPNQQ8FFCM7A) with auto-apply turned off on all workspaces. Customers must re-enable auto-approve manually.

Two lessons. First, the vendor of your infrastructure tooling is itself an attack surface. Second, when a vendor gets breached, the safe default is off: Terraform auto-apply being disabled everywhere until customers opt back in is the right call, and re-enabling it is now a deliberate security decision, not a checkbox you forgot you toggled.

### Vite: a dev server flaw that steals your AI tool credentials

[CVE-2026-140097](https://www.stepsecurity.io/blog/vite-cve-2026-140097-dev-server-rce) is a critical Vite dev server flaw, CVSS 9.1, letting an unauthenticated attacker read local files and run code. CISA added it to the Known Exploited Vulnerabilities catalog December 11 with a December 14 federal deadline. And per [The Hacker News](https://thehackernews.com/2026/12/attackers-exploit-critical-vite-bug-to.html), exploitation now delivers an implant that steals credentials for AI coding tools: Claude Code, Codex, Antigravity, and Gemini CLI.

That last detail is the one to sit with. The attackers are not just after database dumps anymore. They are after the credentials your coding agents use, because those tokens can push code, spend money, and access whatever the agent can touch. Patch the dev server, then audit the credentials of every AI coding tool you run locally.

### Redis: one token became 8.4 MB of backups

Redis published an [incident post](https://redis.io/blog/security-incident-redis-development-systems-122026/) on December 16: on December 14 an attacker used compromised GitHub tokens to add malicious workflows to Redis repos, exposed a limited set of credentials, and pulled 8.4 MB of backup data from 26 entry-level databases. No confirmed tampering with packages or container images, tokens revoked the same day, signing key rotated, releases paused until pipelines are restored.

A CI token that can push a workflow can run your build pipeline, and your build pipeline can touch production. So treat every GitHub token in a repo as a production credential. Rotate it, scope it fine-grained, and review your workflow files for anything you did not commit.

## The through-line: cheaper models, bigger surface

The same week that made agents cheap also shipped four reminders that the surface around them is growing. Mistral 5 puts frontier-adjacent intelligence on a single GPU at $0.105 per million input tokens. Skydive makes desktop automation viable. Anthropic runs 43,000 agents against 5,300 humans. That is the direction of travel, and it is good news for anyone building.

But every one of those agents needs a token, a pipeline, and a box somewhere. Dirty Wrap means your box might already be owned. The HashiCorp and Redis breaches mean the pipeline might already be poisoned. The Vite implant means the credentials in your dev environment are now a target worth attacking specifically. Automation spend is falling. Audit and secrets-hygiene spend should be rising to match.

## Five moves before Monday

1. **Price the open-weight path.** If your agent is burning API tokens, price Mistral 5 Nano or Flash against your current spend before you renew anything. Confirm preview rates first.
2. **Patch your kernels.** Dirty Wrap has a public exploit and a seven-year blast radius. Get every VPS and container host onto a fixed stable: 6.1.195, 6.6.165, 6.12.122, 6.18.68, or 7.3.9 and later.
3. **Rotate CI tokens.** GitHub tokens first, then signing keys, then cloud credentials in CI secrets. Fine-grained, repo-scoped, read-only by default.
4. **Audit your workflow files.** List them, diff them against what you committed, and require CODEOWNERS review on workflow edits. An unexpected workflow file is exactly how the Redis attacker got in.
5. **Cap your API spend.** Hard caps on every model endpoint. Cheap tokens still add up, and an agent stuck in a loop will spend whether or not you are watching.

## Want this handled for you?

Two ways I help with this. If you want agents that run on your own infrastructure with hard spend caps and isolated permissions, that is [Production AI Agent Setup](/services/ai-agent-setup/): from $1,500 one-time, async via Trello, zero status meetings. If you already run an app or an agent stack and cannot say whether its CI tokens are scoped or its secrets are audited, the [IronSource Code Quality and Security Audit](/services/ironsource-audit/) is a line-by-line repo review with a P0/P1/P2 report and a Loom walkthrough, delivered async in 48 to 72 hours, from $750. You can see the kind of thing it catches in [what we found scanning AI-built apps](/blog/what-we-found-scanning-ai-built-apps/).

*Sources checked December 18, 2026: the Mistral 5 announcement, the OpenAI Skydive page, the oss-security disclosure for Dirty Wrap, the HashiCorp security update and incident report, StepSecurity and The Hacker News coverage of CVE-2026-140097, the Redis incident post, and the Anthropic scaling-agents report. Every number above comes from one of those. Vendor performance claims (Skydive speedups, Mistral benchmark positioning) are the vendors' own and worth testing on your workload.*