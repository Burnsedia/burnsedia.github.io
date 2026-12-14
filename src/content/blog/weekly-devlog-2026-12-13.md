---
title: "Weekly Devlog: I Shipped a Security Scanner for AI-Built Apps (v0.1 to v0.3 in One Day) and the Content Engine Behind It"
description: "5 real commits in 2 public repos: ironsource-scan went v0.1.0 to v0.3.0 on Dec 12 with new rules IS025 to IS027, and baileyburnsed.dev shipped llms.txt, AI crawler rules, 9 Atlanta geo pages, and Zapier vs n8n vs Make."
seoTitle: "Weekly Devlog Dec 13: ironsource-scan v0.3 + GEO Ships"
seoDescription: "5 commits, 2 repos: ironsource-scan v0.1 to v0.3 in one day (IS025-IS027), plus llms.txt, 9 Atlanta geo pages, and Zapier vs n8n vs Make."
pubDate: "2026-12-13"
heroImage: "/opensourcesoftware-preview.png"
tags: ["devlog", "ironsource-scan", "security scanner", "ai generated code", "geo", "burnsedia"]
schema: "article"
faq:
  - question: "What is ironsource-scan and does it replace a human IronSource audit?"
    answer: "ironsource-scan is a zero-dependency static scanner with a CLI, an MCP server, a GitHub Action, and a Hermes skill for AI-built apps. It flags repeatable structural and logic traps with exact file and line locations, without executing untrusted code. It does not replace a human audit. Multi-tenant edge cases and architecture calls still need a person reading the repo."
  - question: "What do IS025, IS026, and IS027 actually flag in AI-generated code?"
    answer: "IS025 flags admin checks based on user-controlled user_metadata, such as user.user_metadata.role. IS026 flags untrusted user input concatenated directly into an LLM system prompt. IS027 flags Supabase Storage buckets set to public, which expose uploaded user documents to anyone with the link."
  - question: "Why did the scanner go from v0.1.0 to v0.3.0 in a single day on Dec 12, 2026?"
    answer: "The commits show the sequence. v0.1.0 shipped the CLI, MCP server, Hermes skill, and GitHub Action. v0.2.0 added multi-stack rules, the 2-tier logic bug engine, line-accurate SARIF, and ignore files. v0.3.0 added IS025 to IS027 in the evening. Three releases, one day, same repo."
  - question: "What shipped on baileyburnsed.dev this week with llms.txt and the Atlanta geo pages?"
    answer: "PR #195 merged on Dec 12, 2026. It added llms.txt, AI crawler rules in robots.txt, and 9 Atlanta-Metro geo pages, so AI answer engines can find and cite the site cleanly. PR #194 merged the same day with Zapier vs n8n vs Make 2026, comparing per-task, per-credit, and per-execution billing."
  - question: "Is the hosted IronSource QuickScan API or GitHub App available yet?"
    answer: "No. Issue #6, the hosted QuickScan web API and GitHub App design, is still open. The MCP directory publishing in issue #5 and the SECURITY.md, PyPI, and Marketplace work in issue #4 are also still open. The local CLI and MCP server are what shipped."
  - question: "How much does an IronSource Audit cost and how does the credit toward Unlimited Dev work?"
    answer: "An IronSource Audit starts at $750 one-time with 48 to 72 hour async turnaround, a P0/P1/P2 report, and a 15 to 20 minute Loom walkthrough. If you start Unlimited Dev within 14 days, the $750 is credited 100 percent toward Month 1. Unlimited Dev itself is $4,000 per month, capped at 2 active clients."
---

**TL;DR:** This week was 5 commits in 2 public repos. On Dec 12 I shipped ironsource-scan v0.1.0, v0.2.0, and v0.3.0, adding rules IS025, IS026, and IS027 for user_metadata authorization, prompt injection, and public storage buckets. The site shipped llms.txt, AI crawler robots rules, 9 Atlanta geo pages, and Zapier vs n8n vs Make.

No hype. Just shipped. Here is the week, commit by commit.

## Week at a glance

| Date and time (UTC) | Repo | Commit | What shipped |
|---|---|---|---|
| 2026-12-12 02:44 | burnsedia.github.io | 8a58fba4 | Merge of PR #192 |
| 2026-12-12 02:48 | burnsedia.github.io | fe5cd8b7 | Zapier vs n8n vs Make 2026 comparison |
| 2026-12-12 04:27 | ironsource-scan | 9f7c3a36 | v0.1.0 initial release: CLI, MCP server, Hermes skill, GitHub Action |
| 2026-12-12 04:47 | ironsource-scan | 769e4477 | v0.2.0: multi-stack rules, 2-tier logic engine, line-accurate SARIF, ignores |
| 2026-12-12 18:46 | ironsource-scan | 66228427 | v0.3.0: IS025, IS026, IS027 for AI-generated code flaws |

Five commits. Two public repos. [ironsource-scan](https://github.com/Burnsedia/ironsource-scan) and [burnsedia.github.io](https://github.com/Burnsedia/burnsedia.github.io) are both public, so every line in this post links to code you can read yourself.

## Ship 1: ironsource-scan v0.1.0

I turned the audit method I use by hand into a scanner you can run yourself.

v0.1.0 (commit 9f7c3a36, 2026-12-12 04:27 UTC) shipped four ways to run the same checks: a CLI, an MCP server, a Hermes skill, and a GitHub Action. The target is the same code I see in client audits every week: AI-built Next.js, Supabase, Stripe, and LLM apps written by Lovable, Bolt.new, v0, Cursor, and Replit.

Zero dependencies. Python 3.10 or newer. No executing untrusted code to get findings. That constraint matters. A scanner that runs the target repo to audit it has just made the problem worse.

## Ship 2: v0.2.0, same morning

Twenty minutes later came v0.2.0 (commit 769e4477, 2026-12-12 04:47 UTC). This release is the one that made the scanner usable on a real repo:

- Multi-stack rules, closed in issues [#3](https://github.com/Burnsedia/ironsource-scan/issues/3) (Django, FastAPI, Firebase rules IS011 to IS014) and [#7](https://github.com/Burnsedia/ironsource-scan/issues/7) (Next.js Server Actions, Express, Flask, Rails, Laravel, Docker)
- Exact line numbers with inline SARIF regions, from issue [#1](https://github.com/Burnsedia/ironsource-scan/issues/1) and later [#2](https://github.com/Burnsedia/ironsource-scan/issues/2)
- Comment stripping, a `.ironsourceignore` file, per-line ignores, and Next.js middleware auth detection
- A 2-tier logic bug engine: static heuristics (IS020 to IS024) plus an attack-surface extractor that pulls only the 5 to 15 security-critical files for deep review

The README documents 24 rules today, IS001 to IS016 for multi-stack security and IS020 to IS027 for business logic and AI-generated code flaws. I am not adding a total beyond what the repo states.

Verified from the README at write time, here is how intentional exceptions work:

```text
# Per-line ignore, on the flagged line or the line above
// ironsource-ignore IS010
# ironsource-ignore IS007

# Per-path ignore: create .ironsourceignore at the repo root
app/api/health/*
scripts/*
```

Findings you suppress on purpose should say so in the repo. Silent gaps are how audits fail.

## Ship 3: v0.3.0 and the rules that earned it

The evening commit (66228427, 2026-12-12 18:46 UTC) is the main event of the week. v0.3.0 adds IS025 to IS027. These rules cover three mistakes AI coding assistants ship by default, because the demo works fine without fixing any of them.

| Rule | What it flags | The one-line fix |
|---|---|---|
| IS025 `supabase_user_metadata_authz` (Critical) | Admin or role checks reading `user.user_metadata.role`, a value any signed-in user can edit through the auth API | Gate privileged logic on server-only `app_metadata`, never on user_metadata |
| IS026 `llm_prompt_injection_sink` (High) | Untrusted user input concatenated straight into an LLM system prompt, especially when the model also has tool access | Keep untrusted content in its own user-role message, and give tools least privilege |
| IS027 `supabase_public_storage_bucket` (High) | A Supabase Storage bucket set to `public = true`, exposing uploaded user documents | Make buckets private by default and serve files with signed URLs |

IS025 is the one I want every founder with a Supabase app to remember. `user_metadata` is user-controlled by design. Any check like "is this user an admin" built on it is a self-promotion form. The fix is boring and server-side: `app_metadata`, set only by your own backend.

IS026 needs honest framing. Detection is heuristic, so a finding is a prompt to verify by hand, not a court verdict. The risk rises when untrusted text lands in the system prompt and the model can also call tools that spend money, send mail, or change data. Role separation shrinks that blast radius. It does not make injection impossible and I will not sell it as if it does.

IS027 is the quiet one. A public bucket passes every demo. Anyone who finds an uploaded invoice, ID scan, or client document can then read it without logging in. Private by default, signed URLs for access.

## What I deliberately did not ship

Three issues are still open and I am not dressing them up as done:

- [#6](https://github.com/Burnsedia/ironsource-scan/issues/6): hosted QuickScan web API and GitHub App design
- [#5](https://github.com/Burnsedia/ironsource-scan/issues/5): audit-before-launch MCP prompt and MCP directory publishing
- [#4](https://github.com/Burnsedia/ironsource-scan/issues/4): SECURITY.md, the v0.1.0 tag, and PyPI and GitHub Marketplace listings

The scanner is the wedge. The hosted product is not built yet. Local CLI and MCP first, because that is the part people can run today without handing me their repo.

## Ship 4: the site content and GEO engine

A scanner nobody finds helps nobody. So the same week I fed the other side of the business: baileyburnsed.dev, where the goal is to get found, and to get cited by AI answer engines.

PR [#195](https://github.com/Burnsedia/burnsedia.github.io/pull/195) merged on 2026-12-12. It added three things:

1. `llms.txt`, a plain file that tells AI answer engines what the site covers and which pages matter
2. AI crawler rules in `robots.txt`, so ChatGPT, Perplexity, Claude, and Gemini can read the site on clear terms
3. 9 Atlanta-Metro geo pages, because my buyers are Atlanta founders and operators searching locally

PR [#194](https://github.com/Burnsedia/burnsedia.github.io/pull/194) merged the same day with [Zapier vs n8n vs Make 2026](/blog/zapier-vs-n8n-vs-make-2026/), a pricing comparison built on one idea: Zapier bills per task, Make bills per credit, and n8n bills per execution (or nothing per run if you self-host). The worked example at 10,000 runs is the kind of math a small business can actually budget with.

Two posts are still in PR, not live, and I am listing them as open on purpose: [#196](https://github.com/Burnsedia/burnsedia.github.io/pull/196) Hermes Agent vs OpenClaw vs n8n for self-hosted business automation in 2026, and [#197](https://github.com/Burnsedia/burnsedia.github.io/pull/197) on automating a solo business on one Linux VPS.

## Why this matters if you are about to launch

Here is the bottleneck I see in audit after audit. An AI assistant builds your MVP fast. It also ships the same handful of defaults: a key behind a `NEXT_PUBLIC_` prefix, row-level security switched on with a `USING (true)` policy that lets everyone in, an admin check on a user-editable field, a chat widget that pastes user text into the system prompt of a bot with tools, and a storage bucket anyone can read.

None of that shows up in the demo. All of it shows up after users arrive.

The architecture I sell against that bottleneck is simple. Run the scanner first (it is [open source on GitHub](https://github.com/Burnsedia/ironsource-scan)). Then, if the app handles money, customer data, or admin actions, get a human read before launch: the [IronSource Code Quality and Security Audit](/services/ironsource-audit/) is a line-by-line repo review with a P0/P1/P2 report and a Loom walkthrough, delivered async in 48 to 72 hours.

The honest metric this week is narrow: IS025, IS026, and IS027 now catch three named patterns before launch, with file and line. I am not claiming a percentage-secure score and I am not inventing scan counts.

## Work with me

Three ways in, all async, with work tracked in writing.

- **IronSource Audit, from $750 one-time.** Best if you are launching an AI-built app and want the weak spots ranked before users find them. 48 to 72 hour async turnaround, P0/P1/P2 report, Loom walkthrough. The $750 is credited 100 percent toward Month 1 of Unlimited Dev if you start within 14 days. Start at [/services/ironsource-audit/](/services/ironsource-audit/).
- **Production AI Agent Setup, from $1,500 one-time.** Best if you want a private Hermes or OpenClaw stack on your own server with hard spend caps and one live workflow running in days, not a pilot that dies in a slide deck. See [/services/ai-agent-setup/](/services/ai-agent-setup/).
- **Unlimited Dev Partner, $4,000 per month.** Async senior dev on Trello, month to month, no lock-in. I cap this at 2 active clients total, so the slot math is real. See [/services/unlimited-dev/](/services/unlimited-dev/).

Or run the scanner yourself first: [github.com/Burnsedia/ironsource-scan](https://github.com/Burnsedia/ironsource-scan). Fix what it flags, then decide whether you want a second pair of eyes on the parts a static tool cannot judge.

Repos this week: [Burnsedia/ironsource-scan](https://github.com/Burnsedia/ironsource-scan) and [Burnsedia/burnsedia.github.io](https://github.com/Burnsedia/burnsedia.github.io).
