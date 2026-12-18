---
title: "The Daily Tech Brief: Dec 18, 2026"
description: "Mistral previewed Mistral 5 Nano and Flash under an open-weight license. Nano runs on a single Hopper GPU and Flash scores 40.4 on the Artificial Analysis index at $0.21 per M input tokens. Plus the Redis CI token breach, a 1Password autofill leak, a Google GCP suspension scare, and the Go 1.28 release candidate."
seoTitle: "Daily Tech Brief Dec 18: Mistral 5 Open-Weight Agent Math"
seoDescription: "Mistral 5 Nano runs on one GPU at $0.105 per M input tokens. Plus the Redis GitHub token breach, a 1Password autofill leak, and a Google GCP suspension scare."
pubDate: "2026-12-18"
heroImage: "/opensourcesoftware-preview.png"
tags: ["daily brief", "tech news", "mistral 5", "mistral 5 nano", "mistral 5 flash", "open weights", "ai agents", "redis breach", "1password", "gcp", "go 1.28"]
schema: "article"
faq:
  - question: "Can I run Mistral 5 Nano on my own hardware?"
    answer: "Yes. Per Mistral, Nano has 95B total parameters with 7B active and runs on a single NVIDIA Hopper GPU or through the Mistral API. It is previewed under a flexible open-weight license. Both Nano and Flash are also live on OpenRouter and the Mistral platform, so you can start with the API before you own any GPU."
  - question: "What does Mistral 5 Flash cost per million tokens?"
    answer: "Per Mistral's preview pricing, Flash is $0.21 per million input tokens, $0.025 per million cached input tokens, and $0.60 per million output tokens. Nano is cheaper at $0.105 input, $0.0125 cached input, and $0.30 output. These are preview rates on OpenRouter and the Mistral platform, so confirm current numbers before you budget production spend."
  - question: "How did the Redis GitHub token breach work, and is my CI pipeline exposed?"
    answer: "On December 14 an attacker used compromised GitHub tokens to add malicious workflows to public and internal Redis repositories. The workflows exposed a limited number of credentials, and the attacker retrieved 8.4 MB of backup data from 26 entry-level Redis databases bought through third-party services. If your repo keeps a GitHub token in CI, treat it as a production credential. Rotate it, scope it, and review your workflow files for anything you did not commit."
  - question: "Should I move my AI agent from a big API to a self-hosted open-weight model?"
    answer: "It comes down to volume and data sensitivity. Open-weight models make self-hosting cheaper and local-first less of a compromise, but you still own the GPU, the uptime, and the patching. If client data cannot leave your server, or your token spend is high enough to justify a fixed box, a private VPS with an open-weight model and hard API spend caps is the better trade. Once client text hits a public API it leaves your control, and this week's Redis token breach and 1Password autofill leak show how fast a third party becomes your attack surface. For low-volume or experimental work, the API is simpler."
---

**TL;DR:** Mistral previewed two open-weight models on December 17. Nano runs on a single NVIDIA Hopper GPU. Flash scores 40.4 on the Artificial Analysis index at $0.21 per million input tokens. That rewrites the math on private AI agents. Same day: a Redis CI token breach, a 1Password autofill leak, and a GCP suspension scare.

One release moved the price of intelligence per dollar, and three incidents moved the size of your attack surface. Mistral previewed two open-weight models: Nano runs on a single NVIDIA Hopper GPU, and Flash scores 40.4 on the Artificial Analysis Intelligence Index. In the same window, a Redis CI token leaked backups, a 1Password autofill flow leaked card data, and a founder's Google Cloud project got suspended over a suspected terms violation. Cheaper models widen what you can automate. Every new automation is one more secret worth auditing. Here is the pricing, the breaches, and what to do today.

## The day at a glance

| Story | What happened | Your move |
| --- | --- | --- |
| Mistral 5 Nano and Flash | Open-weight preview. Nano on one Hopper GPU, Flash at 40.4 index and $0.21 per M input | Price the open-weight path against your current API spend |
| Redis CI breach | Compromised GitHub token, malicious workflows, 8.4 MB of backups from 26 databases | Rotate CI tokens and audit workflow files |
| 1Password 1Leak | Autofill leaked names, emails, and partial card numbers | Treat autofill and third-party storage as attack surface |
| Google GCP suspension | A project suspended over a suspected Gemini terms violation, restored in about 2 hours | Do not put one cloud in charge of everything |
| Go 1.28 RC | Release candidate published | Read the release notes and stage the upgrade |

## Mistral 5 Nano and Flash: open weights, frontier math

Mistral previewed [Mistral 5 Nano and Mistral 5 Flash](https://mistral.ai/news/mistral-5/) on December 17, 2026 under a flexible open-weight license. The team nicknamed the pair the NemoChonks. They were built with NVIDIA on the DSX AI Factory Platform as part of the Nemotron Coalition, with pretraining done jointly by Mistral and the Nemotron team and post-training done by Mistral.

The sizes are the story. Nano is 95B total parameters with 7B active, and it runs on a single NVIDIA Hopper GPU or through the Mistral API. Flash is 422B total with 24B active and scores 40.4 on the Artificial Analysis Intelligence Index. Per Mistral, Flash matches the latest DeepSeek, GLM, and Qwen models at a much smaller size, and the company positions it as the best balance of intelligence, speed, cost, and trust for 90 percent of AI workloads.

| Model | Total params | Active params | Input /M tokens | Cached input /M | Output /M tokens |
| --- | --- | --- | --- | --- | --- |
| Mistral 5 Nano | 95B | 7B | $0.105 | $0.0125 | $0.30 |
| Mistral 5 Flash | 422B | 24B | $0.21 | $0.025 | $0.60 |

Nano runs on a single NVIDIA Hopper GPU or the Mistral API. Both are live now on OpenRouter and the Mistral platform. These are preview prices, so confirm current rates before you budget production spend.

Read the vendor claims with one eye open. Mistral says Nano delivers more intelligence per dollar than any open model today, with industry-leading refusal rates for malicious tasks and strong results in agentic cyber defense and vulnerability patching tests. Those are Mistral's own claims, not an independent benchmark, so treat them as a starting hypothesis you test on your own workload, not a guarantee. The 40.4 Artificial Analysis score is the one external number here, and it is the one to anchor on.

The release topped Hacker News at 1,479 points and 360 comments as of this brief, which is the clearest signal yet that the builder community sees where pricing is heading.

[Source: Mistral announcement](https://mistral.ai/news/mistral-5/)

## What this does to agent economics

This is the part that matters for anyone building agents. Open weights at 40.4-index quality and $0.105 to $0.21 per million input tokens change the private-stack math. API spend caps stop being a theoretical control and start being a rounding error. Local-first stops being a compromise you make to save a few dollars.

The decision is simpler than it looks. If client data cannot leave your server, or your token spend is high enough to justify a fixed box, a self-hosted open-weight model on a private VPS wins. You own the GPU and the patching, but the data never leaves and the spend is capped. If the work is low-volume or experimental, the API is simpler and you should stay there. I run this posture for client stacks: Hermes and OpenClaw on a private VPS with hard API spend caps, not client data shipped to a public endpoint. I have also moved client infrastructure from $1,220 a month down to single-digit-dollar monthly costs, so I am not naive about what lean really costs. The deeper cost breakdown is in [self-hosted AI agents vs Zapier and Make](/blog/self-hosted-ai-agents-vs-zapier-make-cost/), and the token side is in [how I cut my agent swarm from 118M tokens a week](/blog/how-i-cut-my-ai-agent-swarm-from-118m-tokens-a-week/).

## Redis: one token became 8.4 MB of backups

Redis published an [official incident post](https://redis.io/blog/security-incident-redis-development-systems-122026/) on December 16 and updated it December 17 at 23:26 UTC. On December 14 an attacker used compromised GitHub tokens to add malicious workflows to public and internal Redis repositories. The workflows ran in internal repos and exposed a limited number of credentials. The attacker then retrieved 8.4 MB of backup data from a small set of 26 entry-level Redis databases purchased through third-party services.

Per Redis: no confirmed tampering with packages or container images, the tokens were revoked December 14, the APT repository signing key is being rotated, and releases are paused until the pipelines are restored. I covered the first half of this in the [Dec 17 brief](/blog/daily-tech-news-2026-12-17-dirty-wrap-kernel-root-patch-day/). The new part is the update, and the checklist that comes with it.

A CI token that can push a workflow can run your build pipeline, and your build pipeline can touch production. So treat CI secrets like production secrets:

```bash
# CI secrets hardening after the Redis incident: 5 moves

# 1. Rotate GitHub tokens. Reissue fine-grained, repo-scoped, read-only by default.

# 2. List every workflow file and diff against what you actually committed:
gh api repos/OWNER/REPO/contents/.github/workflows --jq '.[].name'

# 3. Require review on workflow edits via .github/CODEOWNERS, e.g. a line like:
#    /.github/workflows/    @your-team

# 4. Scope Actions secrets to specific repos and branches, not the whole org.

# 5. Move package signing keys out of CI environment variables into a managed signer.
```

[Source: Redis blog](https://redis.io/blog/security-incident-redis-development-systems-122026/)

## 1Password's autofill leak and a GCP suspension scare

Terra Security's [1Leak research](https://www.terra.security/blog/1leak-1password-autofill-leak), 510 points on Hacker News, reports that a 1Password autofill flow leaked names, emails, and partial card numbers. 1Password published its own [technical analysis](https://1password.com/blog/security-incident-technical-analysis-nov-2026) of the November 2026 incident the same week.

Separately, [Canarics reports](https://canarics.com/blog/google-suspended-our-gcp-project) that Google suspended their entire GCP project over a suspected Gemini terms violation, then restored it within about two hours of their Hacker News post going live.

Two stories, one cause: a third party holding your credentials and your uptime at the same time. The autofill leak is credentials leaving the app. The suspension is uptime depending on a platform that can pull the plug over a terms question. Neither is exotic. Both are why I keep client data and client infrastructure on things I control or can audit.

[Source: Terra Security](https://www.terra.security/blog/1leak-1password-autofill-leak) | [1Password](https://1password.com/blog/security-incident-technical-analysis-nov-2026) | [Canarics](https://canarics.com/blog/google-suspended-our-gcp-project)

## Quick hit: Go 1.28 RC

The [Go 1.28 release candidate](https://go.dev/doc/go1.28) is published, 211 points on Hacker News. If you run Go services, this is your cue to read the release notes and stage the upgrade before it goes final.

[Source: go.dev](https://go.dev/doc/go1.28)

## Five things to do before tomorrow

1. **Evaluate Nano or Flash for agent workloads.** If your agent is burning API tokens, price the open-weight path against your current spend before you renew anything.
2. **Rotate GitHub and CI tokens.** The Redis incident is the reminder. Every repo, every pipeline, every machine that holds one.
3. **Audit your CI workflow files.** List them, diff them, and require review on changes. An unexpected workflow file is exactly how the Redis attacker got in.
4. **Cap your API spend.** Hard caps on every model endpoint. Cheap tokens still add up, and an agent stuck in a loop will spend whether or not you are watching.
5. **Do not put one cloud in charge of everything.** The GCP suspension was a two-hour scare. Imagine it during a launch.

## The through-line: cheaper models, bigger surface

The same release that made open weights cheap also shipped the reminders. Mistral 5 puts frontier-adjacent intelligence on a single GPU at $0.105 to $0.21 per million input tokens. Redis leaked backups through a CI token. 1Password leaked card data through autofill. GCP suspended a project over a terms question. Cheaper models widen what you can automate, and every new automation is one more secret to scope and one more platform you should not depend on completely.

If you want the open-weight math working for you without shipping client data to a public API, that is what [Production AI Agent Setup](/services/ai-agent-setup/) builds: agents on your own VPS with hard API spend caps and isolated permissions, from $1,500 one-time, async via Trello, no recurring status calls. If you already run an agent stack and cannot say whether its CI tokens are scoped or its secrets are audited, the [IronSource Code Quality and Security Audit](/services/ironsource-audit/) is a line-by-line repo review with a P0/P1/P2 report and a Loom walkthrough, delivered async in 48 to 72 hours, from $750. You can see the kind of thing it catches in [what we found scanning AI-built apps](/blog/what-we-found-scanning-ai-built-apps/).

*Sources checked December 18, 2026: the Mistral 5 announcement, the Redis security incident post, Terra Security's 1Leak research, 1Password's technical analysis, the Canarics GCP suspension post, and the Go 1.28 release notes. Hacker News points and comment counts are point-in-time snapshots. Every number above comes from one of those.*