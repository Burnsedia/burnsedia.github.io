---
title: "Daily Devlog Dec 14: 22 Legacy 301s, a 118.6M Token Audit, and 6 Lead-Gen Articles"
description: "One public repo, 16 commits, 14 merged PRs. 22 legacy 301 redirects recovered from GSC dead-URL data, a 118.6M-token agent swarm audit, and 6 evergreen articles merged."
seoTitle: "Daily Devlog Dec 14: 22 Legacy 301s + 118.6M Token Audit"
seoDescription: "16 commits, 14 merged PRs in one public repo. 22 live 301 redirects recovered from GSC dead-URL data, a 118.6M-token swarm audit, 6 evergreen articles."
pubDate: "2026-12-14"
heroImage: "/opensourcesoftware-preview.png"
tags: ["devlog", "building in public", "seo", "ai-agents", "astro", "burnsedia"]
schema: "article"
faq:
  - question: "How do you find dead URLs that are still earning Google impressions?"
    answer: "Pull the Pages report from Google Search Console over a long window. Mine covered 2025-08-16 to 2026-12-12, and I filtered for 404s and soft 404s with non-zero impressions. Then map each dead URL to a live page that covers the same topic. On this site that produced 15 dead URLs from GSC plus 7 dead tag archives, shipped as 22 single-hop 301 rules in netlify.toml."
  - question: "Why use single-hop 301 redirects instead of redirecting everything to the homepage?"
    answer: "A homepage redirect throws away topical relevance and leaves whatever signal existed split. Each rule on baileyburnsed.dev points one hop at a live page covering the same topic, and the rules are non-forced, so a revived tag or post wins again later. The biggest recovery was a django multi-tenant post earning 2,282 impressions at position 9.2. It now points at the course lesson carrying the identical article, so the two URLs stop splitting signals."
  - question: "What did the 118.6M token agent swarm audit actually find?"
    answer: "118,648,022 tokens over 7 days across 374 sessions. Four leaks: one 30-minute Instagram DM cron burning 35.3M+ tokens by waking an LLM 48 times a day with a 4.6 KB prompt even at zero DMs; two legacy duplicate lead crons at about 14M tokens; 134 to 138 skills per profile costing roughly 5,000 to 8,000 tokens per turn; and unpruned tool loops, with one lead-verifier session hitting 16.3M tokens across 145 tool calls. The model was not the problem. The plumbing was."
  - question: "How much does a Production AI Agent Setup cost and what is included?"
    answer: "Starter VPS is $1,500 one-time: 3 business days, 1 live workflow, 30-day warranty. Production Stack is $2,500 one-time: 5 business days, up to 3 live workflows, backups and alerts. Managed Upkeep is $750 per month, cancel anytime, and adds 1 new workflow or custom MCP tool every month. Managed Enterprise Fleet is $5,000 per month with a 2 to 3 client cap, unlimited async Trello requests, and a 48-hour SLA."
  - question: "How much does an IronSource Audit cost and how does the credit toward Unlimited Dev work?"
    answer: "An IronSource Audit starts at $750 one-time across 3 flat tiers, with 48 to 72 hour async turnaround, a line-by-line repo review, a P0/P1/P2 report, and a 15 to 20 minute Loom walkthrough. If you start Unlimited Dev within 14 days, the full $750 is credited toward Month 1. Unlimited Dev is $4,000 per month, month to month, async only via Trello, and capped at 2 active clients."
---

**TL;DR:** One public repo, 16 commits, 14 merged PRs, zero upstream open-source PRs. The money item: 22 single-hop 301 redirects recovered from Google Search Console dead-URL data, one of them earning 2,282 impressions at position 9.2. Plus a 118.6M-token agent swarm audit and 6 evergreen lead-gen articles.

No hype. Just shipped. Here is Dec 14.

## What shipped

All work landed in one public repo: [Burnsedia/burnsedia.github.io](https://github.com/Burnsedia/burnsedia.github.io), the Astro site behind baileyburnsed.dev. Fourteen PRs merged between 07:00 and 15:21 UTC, plus one manual conflict-resolution merge. One PR stayed open through the window: [#208](https://github.com/Burnsedia/burnsedia.github.io/pull/208), the conversion-path work. That one merged the next day.

| PR | Commit | What changed | Merged (UTC) |
|---|---|---|---|
| [#198](https://github.com/Burnsedia/burnsedia.github.io/pull/198) | `3ed8f0c8` | [Weekly devlog Dec 13](/blog/weekly-devlog-2026-12-13/), security scanner for AI-built apps (+145/-10) | 07:00 |
| [#196](https://github.com/Burnsedia/burnsedia.github.io/pull/196) | `ea221c58` | Hermes vs OpenClaw vs n8n for self-hosted automation (+150/-2) | 07:00 |
| manual merge | `fb3d5d25` | Conflict resolution on llms.txt, llms-full.txt, robots.txt, services.ts (+427/-2) | 07:21 |
| [#197](https://github.com/Burnsedia/burnsedia.github.io/pull/197) | `4a9a489d` | [How I automated most of my solo business on one Linux VPS](/blog/how-i-automated-my-solo-business-on-one-vps/) (+105/-0) | 07:32 |
| [#199](https://github.com/Burnsedia/burnsedia.github.io/pull/199) | `ddcca12b` | [118M-token swarm audit post](/blog/how-i-cut-my-ai-agent-swarm-from-118m-tokens-a-week/) (+149) | 09:35 |
| [#200](https://github.com/Burnsedia/burnsedia.github.io/pull/200) | `2230eaf0` | [We scanned 6 AI-built apps before launch. Half had a real security bug.](/blog/what-we-found-scanning-ai-built-apps/) (+201/-10) | 11:50 |
| [#201](https://github.com/Burnsedia/burnsedia.github.io/pull/201) | `fe4b6069` | [7 ways to use AI agents to make money](/blog/7-ways-to-use-ai-agents-to-make-money/) (+139/-2) | 11:50 |
| [#203](https://github.com/Burnsedia/burnsedia.github.io/pull/203) | `a66684b0` | [AI missed-call and lead follow-up for Atlanta trades](/blog/ai-automation-for-atlanta-trades-missed-calls/) (+140/-2) | 11:51 |
| [#204](https://github.com/Burnsedia/burnsedia.github.io/pull/204) | `574413f4` | [django-tenants settings.py for multi-tenant SaaS](/blog/django-tenants-multi-tenant-saas-guide/) (+182/-2) | 11:52 |
| [#205](https://github.com/Burnsedia/burnsedia.github.io/pull/205) | `bdd0f119` | [Private AI client intake for law firms](/blog/private-ai-for-law-firms-client-intake/) (+128/-2) | 11:52 |
| [#207](https://github.com/Burnsedia/burnsedia.github.io/pull/207) | `02c4e858` | 22 legacy 301 redirects for dead URLs still earning impressions (+130) | 12:39 |
| [#206](https://github.com/Burnsedia/burnsedia.github.io/pull/206) | `0c6e982b` | Batch 1 lead-gen articles, 6 files by GitHub's count (+906/-0) | 12:39 |
| [#202](https://github.com/Burnsedia/burnsedia.github.io/pull/202) | `7cc1b7e1` | Cost article's llms.txt refresh (+139/-2 per GitHub; the article itself landed via #206) | 12:40 |
| [#209](https://github.com/Burnsedia/burnsedia.github.io/pull/209) | `af509823` | [Daily Tech Brief Dec 14](/blog/daily-tech-news-2026-12-14-antigravity-ssd-write-amplification/) (+218/-2) | 13:55 |
| [#210](https://github.com/Burnsedia/burnsedia.github.io/pull/210) | `bdb28d3f` | [Self-hosted AI agent vs Zapier vs Make, 12-month cost ledger](/blog/self-hosted-ai-agents-vs-zapier-make-cost/) (+201/-2) | 15:21 |

## The 22 redirects that recover dead Google impressions

The redirect PR, [#207](https://github.com/Burnsedia/burnsedia.github.io/pull/207), commit `02c4e858`, is the part of this day that pays for itself.

The source list came from Google Search Console, window 2025-08-16 to 2026-12-12: 15 dead URLs with live impressions, plus 7 dead tag archives found by hand. These pages returned 404 while Google still showed them in search results. An impression with no landing page is a wasted crawl slot. Twenty-two dead URLs were eating those slots.

The fix is 22 `[[redirects]]` blocks in [netlify.toml](https://github.com/Burnsedia/burnsedia.github.io/blob/master/netlify.toml). Each one follows the same pattern:

```toml
[[redirects]]
  from = "/blog/how-to-use-django-for-multi-tenant-saas/"
  to = "/courses/django-saas-foundations/lesson-06-how-to-use-django-for-multi-tenant-saas/"
  status = 301
```

Three rules held on every block:

1. Single hop, and never to the homepage. Each dead URL points at one live page that covers the same topic, so the redirect carries relevance instead of dumping traffic on a generic page.
2. No `force = true`. If a tag archive or an old post gets revived later, the real page wins again. The redirect only exists while the URL is dead.
3. No chains. One hop only. Chains leak equity and make verification painful.

The biggest recovery: `/blog/how-to-use-django-for-multi-tenant-saas/` was pulling 2,282 impressions at position 9.2. The same article lives inside a course lesson, so the two URLs were splitting signals. The redirect now points the old URL at the lesson, and the signals merge.

I re-checked a sample today, Dec 16. All still return single-hop 301s:

- `/blog/how-to-use-django-for-multi-tenant-saas/` → `/courses/django-saas-foundations/lesson-06-how-to-use-django-for-multi-tenant-saas/`
- `/projects/` → `/products/` (the old /projects/ page 404s because that collection no longer exists)
- `/tags/twitter/` → `/tags/`

One honest scar: the commit message headline says "26 single-hop 301s", but the diff contains 22 `[[redirects]]` blocks. I counted twice. The commit's own dead-URL breakdown (15 in GSC plus 7 tag archives) adds up to 22 as well. So 22 is what is in the file, and 22 is the number I use. Where the 26 came from stays an open question.

netlify.toml on master now carries 32 `from =` rules total: the 10 that were already there, plus these 22.

## The 118.6M token audit nobody wanted to see

Commit `ddcca12b`, merged via [#199](https://github.com/Burnsedia/burnsedia.github.io/pull/199), added [My 12-Agent VPS Swarm Burned 118M Tokens in a Week](/blog/how-i-cut-my-ai-agent-swarm-from-118m-tokens-a-week/). The post's numbers, pulled from 7 days of session logs:

- 118,648,022 total tokens
- 374 sessions
- 5,664,013 uncached input tokens
- 111,973,820 cached input tokens
- 1,010,189 output tokens

The audit splits the burn into four leaks, straight from the post's own table:

| Leak | 7-day cost | Root cause |
|---|---|---|
| One 30-min Instagram DM cron | 35.3M+ tokens | Woke an LLM 48 times a day (336 times a week) with a 4.6 KB prompt, even when zero DMs arrived |
| Two legacy duplicate lead crons | ~14M tokens | Re-ran sourcing and digests that deterministic Python scripts already handled |
| 134 to 138 skills per profile | ~5,000 to 8,000 tokens per turn | Every business bot carried Apple, ML, creative, and dev skill indexes in its system prompt |
| Unpruned tool loops (`proactive_prune_tokens: 0`) | 16.3M tokens in one session | `lead-verifier` ran 145 tool calls in one task. `exec-admin` ran 77 calls for 9.3M tokens |

The uncomfortable part: the model was not the problem. The plumbing was. A cron that fires every 30 minutes and wakes an LLM to check for DMs burned more tokens in a week than real conversations use in a month. If you run agents in production, audit the plumbing before you upgrade the model.

## Six evergreen articles, one batch, two pricing corrections

Dec 14 also shipped 6 evergreen lead-gen articles:

- [what-we-found-scanning-ai-built-apps](/blog/what-we-found-scanning-ai-built-apps/)
- [7-ways-to-use-ai-agents-to-make-money](/blog/7-ways-to-use-ai-agents-to-make-money/)
- [true-cost-private-ai-agent-small-business-2026](/blog/true-cost-private-ai-agent-small-business-2026/)
- [ai-automation-for-atlanta-trades-missed-calls](/blog/ai-automation-for-atlanta-trades-missed-calls/)
- [django-tenants-multi-tenant-saas-guide](/blog/django-tenants-multi-tenant-saas-guide/)
- [private-ai-for-law-firms-client-intake](/blog/private-ai-for-law-firms-client-intake/)

The bookkeeping here is messy enough that I will report it straight. PR [#206](https://github.com/Burnsedia/burnsedia.github.io/pull/206) is the "batch 1" umbrella, and GitHub counts it at +906/-0 across 6 files. But 5 of those 6 articles had already reached master minutes earlier through their own PRs: #200, #201, #203, #204, #205. So #206's incremental squash commit only added one new file, the true-cost article at +136 lines. PR [#202](https://github.com/Burnsedia/burnsedia.github.io/pull/202) merged 13 seconds after #206, and its commit on master carries only the llms.txt and llms-full.txt refresh (+3/-2), because the article itself had already landed. Six articles shipped. The merge bookkeeping is what it is.

Verification numbers from the #206 PR body, all confirmed at merge time: 261 pages built, 16/16 internal links resolve in dist/, 15/15 external sources return 200, and FAQPage JSON-LD on every post (34 Q&As total).

Two pricing corrections landed after live re-verification on Dec 14: Doug AI is $29/user/mo (the brief pack said $299/mo), and the trades seat range is $29/user to $797/mo. Both errors would have shipped if the brief had been trusted instead of the vendor page. Re-verify competitor pricing at merge time, not brief time.

## Still open on Dec 14: PR #208 and the missing conversion path

PR [#208](https://github.com/Burnsedia/burnsedia.github.io/pull/208) sat open and unmerged through the whole window: +303/-41 across 10 files, adding a booking CTA to home and services, homepage email capture, and a real /contact/ page. Its body measured the live HTML at 12:35 UTC: / and /services/ had 0 Calendly links, 0 forms, 0 inputs, 0 mailto, and /contact/ returned 404. The storefront had no conversion path at all.

Update since the window: #208 merged at 2026-12-15T22:44:24Z. I verified today that /contact/ returns 200 and the homepage carries the Calendly link. The [Dec 15 devlog](/blog/daily-devlog-2026-12-15/) covers the merge in detail.

## What is next

The merge gate on #208 was human, and that gate opened the next day. Nothing else is queued that is not already a public commit.

## Work with me

Three ways in, all async, all tracked in writing. Work runs through Trello and Loom, never a standing meeting.

- **Production AI Agent Setup, from $1,500 one-time.** Starter VPS is $1,500 (3 business days, 1 live workflow, 30-day warranty). Production Stack is $2,500 (5 business days, up to 3 live workflows, backups and alerts). Managed Upkeep at $750 per month adds 1 new workflow or custom MCP tool every month. If the 118M-token audit above reads like your infra, this is the fix: [/services/ai-agent-setup/](/services/ai-agent-setup/).
- **IronSource Audit, from $750 one-time.** Best if you are launching an AI-built app and want the weak spots ranked before users find them. 48 to 72 hour async turnaround, line-by-line repo review, P0/P1/P2 report, 15-20 minute Loom walkthrough. Credited 100 percent toward Month 1 of Unlimited Dev if you start within 14 days. See [/services/ironsource-audit/](/services/ironsource-audit/).
- **Unlimited Dev Partner, $4,000 per month.** Onshore senior dev on Trello, month to month, zero lock-in. I cap this at 2 active clients total, so the slot math is real. See [/services/unlimited-dev/](/services/unlimited-dev/).

If none of those fit yet, the 15-minute scoping call is free and you get a straight answer. Book it at [/contact/](/contact/).

Repo for today: [Burnsedia/burnsedia.github.io](https://github.com/Burnsedia/burnsedia.github.io).