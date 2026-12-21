---
title: "The Daily Tech Brief: Dec 21, 2026"
description: "Google's SpannerCG cuts coding-agent tokens up to 50%, TypeScript 7.1 ships Content Mappers, a Gemini notification bug leaks chat titles, and a 10-year dataset shows hacks going exponential while individual sites get more reliable."
seoTitle: "Daily Tech Brief Dec 21: SpannerCG Cuts Agent Tokens, TS Mappers"
seoDescription: "Google's SpannerCG cuts coding-agent tokens up to 50%, TypeScript 7.1 adds Content Mappers, and a Gemini notification bug leaked chat titles."
pubDate: "2026-12-21"
heroImage: "/opensourcesoftware-preview.png"
tags: ["daily brief", "tech news", "spannercg", "typescript 7.1", "content mappers", "gemini", "responsible disclosure", "chicane", "ai security", "cve", "ai agents", "token cost"]
schema: "article"
faq:
  - question: "What is SpannerCG and does it really cut AI coding agent token costs?"
    answer: "SpannerCG is an open-source code-graph indexer and MCP tool that Google Cloud announced on December 19, 2026. It builds a graph of your repository on Spanner and serves precise code navigation and impact analysis through deterministic search and graph traversal. Google's benchmarks on large multi-file repositories show AI coding agents using up to 50% fewer tokens and making up to 65% fewer tool calls. Google notes that savings varied with codebase structure, language, model reasoning effort, and agent harness output limits, so treat the ceiling as a ceiling, not a promise."
  - question: "Do I need Google Cloud Spanner to use SpannerCG?"
    answer: "Yes. The indexer stores graph metadata in a Spanner instance, and Google's pitch is that it is your private instance, governed by your existing security policies, encryption keys, and regional residency settings. Your source files stay in your environment and parsing happens locally or in your CI pipeline. That also means you are adding a managed database dependency to save tokens, so price the Spanner instance against your current token bill before you index anything."
  - question: "What are TypeScript Content Mappers and should I migrate my codegen watcher?"
    answer: "Content Mappers are a first-party plugin point in tsc, shipped in TypeScript 7.1 on December 17, 2026. They let the compiler type-check non-TypeScript files such as .sql, .toml, and .vue by importing them directly from .ts. Edits flow into types on save, with no generated .d.ts files and no background watcher. If you run graphql-codegen, prisma generate, sqlc, or typed-css-modules just to keep types in sync, that is exactly the class of workaround this replaces. Migrate one format at a time and keep the old pipeline until the new types match."
  - question: "How did the Gemini chat title leak expose other people's conversations?"
    answer: "Paul Koeck found that Gemini's per-user notification objects had their owner field set to is_public in Google's Punctual notification service. He could register a watch on the feed and receive chat titles and conversation IDs while signed out, with no cookies and no OAuth token. Private objects were rejected when requested without credentials, but these were not private because of that owner field. Google marked the bug fixed on November 19, 2026, Koeck confirmed the fix on November 28, and Google's Vulnerability Reward Program paid $31,337."
  - question: "Is AI making software less secure in 2026?"
    answer: "The data says attack volume is rising fast and per-site reliability is improving at the same time. Peter Vijeh's 10-year retrospective shows published CVEs going from 6,457 in 2016 to 122,172 through December 2026, and FBI IC3 losses from $1.45B to $20.88B in 2025. Meanwhile the share of data-center operators reporting an outage fell from 78% in 2020 to 50% in 2025. Both things are true because individual systems are tougher while shared dependencies and single-event blast radius got bigger. AI accelerates the attacker's recon and the developer's output at once, so the defensible move is fewer secrets, tighter auth, and hard spend caps."
  - question: "How does an async code audit catch an is_public notification bug or over-scoped CI secrets?"
    answer: "An audit traces authorization from the object's owner field to the read path instead of trusting that a route requires login. It checks the subscription, not just the endpoint, and it tests with no credentials. It also diffs CI workflow files against what you actually committed, and reads every secret that can reach a build runner. IronSource audits are a line-by-line repo review with a P0/P1/P2 report and a Loom walkthrough, delivered async in 48 to 72 hours, starting at $750. You can see the class of finding in what we found scanning AI-built apps."
---

**TL;DR:** Google open-sourced SpannerCG, a code-graph MCP tool that cuts coding-agent tokens up to 50% and tool calls up to 65%. TypeScript 7.1 shipped Content Mappers, a first-party replacement for a decade of codegen watchers. A Gemini notification bug leaked strangers' chat titles. Published CVEs hit 122,172 in 2026, a monthly rate 32 times the 2016 pace.

Two releases this week aimed at the same line item: what your agent costs to run. Agents now drive a real share of dev spend, and the winners are the teams who shrink context and cap the bill instead of buying more quota. Same window, the security tab came due. A live feed of strangers' Gemini chat titles, a decoy proxy built to waste an AI attacker's time, and a 10-year dataset showing hacks climbing while individual sites got more reliable.

## The day at a glance

| Story | What happened | Your move |
| --- | --- | --- |
| SpannerCG | Open-source code-graph MCP tool. Up to 50% fewer tokens, 65% fewer tool calls | Index the repo before you buy more quota |
| TypeScript 7.1 | Content Mappers type-check .sql, .toml and .vue imports natively | Retire one codegen watcher |
| Gemini chat titles | A signed-out watch leaked other users' titles. $31,337 reward | Test your notification feed with no cookies |
| Chicane | Free Apache 2.0 decoy proxy for AI attack agents | Run it in observe mode in front of an API |
| 10-year retrospective | CVEs at a 32x monthly pace, per-site outages down to 0.64x | Price blast radius, not just likelihood |

## SpannerCG: stop paying your agent to grep

Google Cloud announced [Spanner code graph](https://cloud.google.com/blog/products/databases/cut-ai-coding-agent-token-costs-with-code-graphs-on-spanner) (SpannerCG) on December 19, 2026, written by Charlie Qian (Software Engineer) and Piyush Mathur (Group Product Manager). It is an open-source code-graph indexer and MCP tool. It builds a graph of your repository on Spanner and serves precise navigation and impact analysis through deterministic search and graph traversals.

The number that matters is how much of the context window your agent burns just finding the right file, not the model's price. Google says agents using traditional file search (grep, find, full-file reads) often spend 40% to 60% of conversation turns and token budget searching for code.

| Context strategy | Search overhead | Token effect |
| --- | --- | --- |
| grep, find, full-file reads | 40% to 60% of turns and budget spent finding code | Baseline |
| SpannerCG code graph over MCP | Deterministic navigation and impact analysis | Up to 50% fewer tokens, up to 65% fewer tool calls |

Those figures come from Google's internal A/B tests across open-source repositories, and Google is upfront that savings varied by codebase structure, language, model reasoning effort, and harness output limits. It is a vendor benchmark. It is also the only benchmark we have, and the mechanics are sound: a graph lookup is one tool call, a grep spiral is many.

```bash
# Any MCP-compatible agent: install the CLI, then connect it
npm install -g @google-cloud/spannercg
spannercg connect

# OpenAI Codex has a plugin path
codex plugin marketplace add cloudspannerecosystem/spannercg
codex plugin add spannercg@spannercg
```

It connects over Model Context Protocol to Claude Code, Google Antigravity, and OpenAI Codex. Index once and every developer on the team gets the savings, which is the compounding part.

The catch: you are adding a managed database dependency to shave tokens. Source files stay in your environment (parsing happens locally or in CI), and graph metadata lives in your private Spanner instance with your encryption keys and regional settings. But it is still another cloud bill. I have taken a client stack from $1,220 a month to $6.99, so I am not going to pretend a Spanner instance is free. Measure what you burn first. If the grep spiral is your biggest line item, index. If it is not, you just bought infrastructure to fix the wrong problem. More on the token side in [how I cut my agent swarm from 118M tokens a week](/blog/how-i-cut-my-ai-agent-swarm-from-118m-tokens-a-week/).

[Source: Google Cloud blog](https://cloud.google.com/blog/products/databases/cut-ai-coding-agent-token-costs-with-code-graphs-on-spanner) | [github.com/cloudspannerecosystem/spannercg](https://github.com/cloudspannerecosystem/spannercg)

## TypeScript 7.1 and the end of the codegen watcher

TypeScript 7.1 shipped on December 17, 2026, announced by Daniel Rosenwasser. The headline feature is [Content Mappers](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1/): a first-party plugin point inside tsc that lets the compiler type-check files that are not TypeScript, such as .sql, .toml and .vue, by importing them directly from .ts.

The workflow change is the point. Edits flow into types on save. No generated .d.ts files. No background codegen watcher eating a core and a half. The release also published an experimental WebAssembly package for running tsc in browsers and WASI runtimes, stabilized es2026 as a target and lib, and added a --disableDynamicImportExtensionRewriting option.

Colin McDonnell ([Zod, tRPC, Nub](https://colinhacks.com/essays/typescript-content-mappers)) wrote the essay that explains why this is bigger than it looks. It hit 567 points on Hacker News. His argument: for a decade the ecosystem patched the format gap with codegen daemons (graphql-codegen, prisma generate, sqlc, typed-css-modules), and a built-in JSON-RPC plugin system replaces that entire class of workaround.

If you run Astro or Vue, you already import .vue components into TypeScript and hope the types line up. If you run Django or a SQL-first backend, your SQL lives in separate files and your types come from a generator you have to babysit. Both cases are now a compiler plugin. I would not rip out a working pipeline tomorrow, but I would stop writing a new watcher today.

[Source: TypeScript blog](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1/) | [Colin McDonnell's essay](https://colinhacks.com/essays/typescript-content-mappers)

## The Gemini leak: an owner field set to public

Security researcher Paul Koeck [published the writeup](https://paul.koeck.dev/writeups/gemini-chat-titles) on December 19, 2026. It hit 811 points on Hacker News.

Google's Punctual notification service streams change events to browsers. The browser registers a watch, and Punctual sends back updates. Punctual gives each object an owner. When Koeck asked for private objects while signed out, he got exactly what you would expect: rejected. But Gemini's per-user notification objects had their owner set to is_public. His user ID was part of the path Punctual used to match events. That did not make the events private.

So he registered the watch with no cookies and no OAuth token, and chat titles and conversation IDs streamed to his browser across accounts while tasks were still running. He did not need a user ID, a link to the chat, or a Google account.

| Date | Event |
| --- | --- |
| Sep 7, 2026 | Reported to Google |
| Sep 10, 2026 | Accepted, bug filed with the product team |
| Nov 19, 2026 | Google marked it fixed |
| Nov 28, 2026 | Koeck reran the original test, still signed out. Watch accepted, no titles returned |
| Dec 3, 2026 | Vulnerability Reward Program confirmed the reward |
| Dec 12, 2026 | Koeck gave notice of planned publication |

Google paid $31,337. The bug is fixed, and the fix was verified by the person who found it, not just declared by the vendor.

The lesson generalizes to anyone shipping a notification feed. Per-user objects need a per-user owner. An IDOR check belongs on the subscription, not only on the read, because the subscription is what decides who receives the stream.

```bash
# Signed-out read test. Run it against your own notification feed.
# 1. Open the feed URL in a private window. No cookies, no token.
# 2. Register a watch on another user's object ID.
# 3. Read the stream.
# Pass: the watch is rejected, or it accepts and streams nothing.
# Fail: titles, IDs, or any field of another user's object comes back.
```

[Source: Paul Koeck](https://paul.koeck.dev/writeups/gemini-chat-titles)

## Chicane, and the bill that keeps growing

[Manifold Security open-sourced Chicane](https://www.manifold.security/blog/chicane-open-source-web-decoy) on December 17, 2026. Oleksandr Yaremchuk, CTO and co-founder, describes it as a free reverse proxy that answers suspicious requests with convincing decoys: fictional records, simulated changes. The request never reaches your application, and you get a log of what the agent tried to read or change.

The design assumes the attacker is an agent that learns from responses. Blocking a request does not stop the agent. It just redirects it. Feeding it a believable fake page keeps it busy. In Manifold's lab test with the open-source pentesting tool Strix against a site with known flaws, both AI models found a way in while Chicane only logged. With decoys on, neither did. Request volume reaching the test site fell from 4,707 to 27 with Claude Mythos 5.2, and from 288 to 120 with GLM 5.3. Manifold notes each comparison covers one pair of runs with different model budgets, so read it as direction, not a leaderboard.

Over seven days of live traffic it checked 177,019 requests across two subdomains and recorded 701 decoy hits, adding 0.1 ms at median latency and 2.5 ms at p99. It runs standalone or with Envoy, reads YAML rules, and supports forward auth with NGINX or Traefik. Apache 2.0, at github.com/manifold-security/chicane. Run it in observe mode first and check what it catches on a normal week before you let it answer anything.

Then there is [Peter Vijeh's 10-year retrospective](https://petervijeh.com/projects/hacks-and-outages), #1 on Hacker News today, built from ITRC, FBI IC3, Verizon DBIR, IBM, Comparitech, CVE.org and Uptime Institute data, with the CSVs and a verification script at [github.com/pvijeh/hacks-and-outages-data](https://github.com/pvijeh/hacks-and-outages-data).

| Metric | 2016 | 2025 | 2026 |
| --- | --- | --- | --- |
| Published CVEs (CVE.org) | 6,457 | 48,149 | 122,172 through December |
| FBI IC3 reported losses | $1.45B | $20.88B | Report due 2027 |
| US data compromises (ITRC) | 1,099 | 3,322 | 3,064 through Sep 30 |
| Average breach cost (IBM) | $4.00M | $4.44M | $4.99M |
| Operators reporting an outage | 78% (2020) | 50% | 0.64x per-site rate |

Two curves, opposite directions. Published CVEs went from 6,457 to 122,172, or a monthly rate 32 times the 2016 pace (17.2k in November 2026), and part of that is how bugs get counted, not just more bugs. IC3 losses multiplied 14x. ITRC logged 3,064 compromises in nine months of 2026 with over 573 million victim notices, more than double all of 2025. Q3 ransomware rose 61% year over year.

Meanwhile per-site data-center outages fell for five straight years, from 78% of operators in 2020 to 50% in 2025. Individual systems got more reliable. Single-event damage got worse, because shared cloud choke points and attacks on utilities concentrate the blast. The anchors are the $5.4B CrowdStrike outage and the $3.09B Change Healthcare attack. Fewer sites fall over, and when one does, it takes more with it.

[Source: petervijeh.com](https://petervijeh.com/projects/hacks-and-outages) | [Manifold Security](https://www.manifold.security/blog/chicane-open-source-web-decoy)

## Six things to do before tomorrow

1. Index your repo for the agent before you buy more quota. Measure the grep spiral first, then decide.
2. Cap API spend per workflow. Put a hard limit on every endpoint. An agent in a loop spends whether or not you are watching.
3. Kill one codegen watcher with a Content Mapper, starting with the format you regenerate most.
4. Test your notification feed signed out. No cookies, no token, another user's object ID.
5. Rotate anything that touches CI, and diff your workflow files against what you committed.
6. Price blast radius, not just likelihood. One shared dependency is one outage for everyone who depends on it.

## The through-line: shrink the context, gate the action

SpannerCG cuts the tokens your agent wastes looking for code. Content Mappers cut the build step you maintain just to get types. Chicane wastes the attacker's tokens instead of yours. The retrospective says the average site is safer and the worst day is more expensive. All four point the same way: reduce what you spend, and put a gate in front of what can go wrong at once.

If you want the agent stack that already works this way, [Production AI Agent Setup](/services/ai-agent-setup/) builds agents on your own VPS with hard API spend caps and isolated permissions, from $1,500 one-time, async via Trello, zero status meetings. If your app already ships and you cannot say who can read your notification feed or what your CI token can reach, the [IronSource Code Quality and Security Audit](/services/ironsource-audit/) is a line-by-line repo review with a P0/P1/P2 report and a Loom walkthrough, from $750, delivered in 48 to 72 hours. You can see the kind of thing it catches in [what we found scanning AI-built apps](/blog/what-we-found-scanning-ai-built-apps/).

*Sources checked December 21, 2026: the Google Cloud SpannerCG post, the SpannerCG GitHub repo, the TypeScript 7.1 announcement, Colin McDonnell's essay, Paul Koeck's Gemini writeup, Manifold's Chicane announcement, and the Vijeh retrospective plus its dataset. Hacker News points and comment counts are point-in-time snapshots. Every number above comes from one of those.*
