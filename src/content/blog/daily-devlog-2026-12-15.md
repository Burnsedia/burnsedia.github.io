---
title: "Daily Devlog Dec 15: The Conversion Path Went Live, and the Funnel Is No Longer a 404"
description: "One commit, one merged PR, zero upstream OSS PRs. PR #208 shipped a booking CTA, homepage email capture, and a real /contact/ page. Live-verified 200 with zero UTM params."
seoTitle: "Daily Devlog Dec 15: /contact/ Went Live"
seoDescription: "One commit, one merged PR. PR #208 shipped a booking CTA, homepage email capture, and a real /contact/ page. Live-verified 200, 0 UTM params."
pubDate: "2026-12-15"
heroImage: "/opensourcesoftware-preview.png"
tags: ["devlog", "building in public", "conversion", "astro", "seo", "burnsedia"]
schema: "article"
faq:
  - question: "How do you add a booking CTA without duplicating the link on every page?"
    answer: "Build one component and pass the page and slot in as props. BookingCta.astro imports INTRO_CALL_URL from src/consts.ts and takes source, placement, label, and variant. Every instance carries data-track-event, data-track-source, data-track-placement, and data-track-label, so one link definition gives you per-placement attribution. The homepage hero, the /services/ hero, and the /contact/ page all render the same component with different source and placement values."
  - question: "Why keep UTM parameters off on-site links and only use them on external and social links?"
    answer: "An on-site link with a UTM string overwrites the referrer and makes your own navigation look like a new campaign session in analytics. On baileyburnsed.dev, /, /services/, and /contact/ each measured 0 utm_ occurrences in served HTML after PR #208 merged. Source attribution for on-site clicks comes from the data-track attributes instead, and UTM stays on external and social links where there is no referrer to preserve."
  - question: "What did the /contact/ page need to be indexable and rankable?"
    answer: "A unique title, a unique meta description, a canonical, one H1, and a place in the sitemap. The live page serves a 43 character title, a 140 character description, a canonical pointing at https://baileyburnsed.dev/contact/, exactly 1 H1, and BreadcrumbList JSON-LD. https://baileyburnsed.dev/sitemap-0.xml returns 200 with 274 loc entries and includes /contact/."
  - question: "How much does a Production AI Agent Setup cost and what is included?"
    answer: "Starter VPS is $1,500 one-time: 3 business days, 1 live workflow, 30-day warranty. Production Stack is $2,500 one-time: 5 business days, up to 3 live workflows, backups and alerts. Managed Upkeep is $750 per month, cancel anytime, and adds 1 new workflow or custom MCP tool every month. Managed Enterprise Fleet is $5,000 per month with a 2 to 3 client cap, unlimited async Trello requests, and a 48-hour SLA."
  - question: "How much does an IronSource Audit cost and how does the credit toward Unlimited Dev work?"
    answer: "An IronSource Audit starts at $750 one-time across 3 flat tiers, with 48 to 72 hour async turnaround, a line-by-line repo review, a P0/P1/P2 report, and a 15 to 20 minute Loom walkthrough. If you start Unlimited Dev within 14 days, the full $750 is credited toward Month 1. Unlimited Dev is $4,000 per month, month to month, async only, and capped at 2 active clients."
  - question: "Is the booking CTA and /contact/ page on baileyburnsed.dev live now?"
    answer: "Yes. PR #208 merged at 2026-12-15T22:44:24Z and I verified the result over real HTTP between 23:06 and 23:08 UTC the same day. /contact/ returns 200, / returns 200 with 1 calendly link and 1 form, and /services/ returns 200 with 1 calendly link. Yesterday's devlog answered this question with a no, so the answer flipped today."
---

**TL;DR:** One public repo, one commit, one merged PR, zero upstream open-source PRs. PR #208 shipped a booking CTA, homepage email capture, and a real `/contact/` page. `/contact/` went 404 to 200 and I verified it over real HTTP. Three things are still not done: yesterday's devlog 404s, today's tech brief 404s, and issue #188 is untouched.

No hype. Just shipped. Here is Dec 15.

## What shipped today

All work landed in one public repo: [Burnsedia/burnsedia.github.io](https://github.com/Burnsedia/burnsedia.github.io), the Astro site behind baileyburnsed.dev.

| Commit | PR | What changed | Verified status |
|---|---|---|---|
| `f25684a6` | [#208](https://github.com/Burnsedia/burnsedia.github.io/pull/208) | Booking CTA, homepage email capture, real `/contact/` page (+303/-41, 10 files) | Merged 2026-12-15T22:44:24Z, live-verified 200 |

That is the whole daily window: exactly 1 commit since 2026-12-14T23:04:08Z. The PR sat open for 34.1 hours before a human merged it, same gate as every other PR this week.

Here is the shape of the change, file by file:

| File | +/- |
|---|---|
| `src/pages/contact.astro` | +167/-0 |
| `src/components/shared/NewsletterInlineForm.astro` | +58/-0 |
| `src/components/shared/BookingCta.astro` | +38/-0 |
| `src/components/homepage/HomeNewsletter.astro` | +16/-0 |
| `src/pages/services/index.astro` | +11/-1 |
| `src/components/homepage/HomeHero.astro` | +4/-6 |
| `src/components/shared/Header.astro` | +3/-1 |
| `src/components/shared/newsletter.astro` | +3/-33 |
| `src/pages/index.astro` | +2/-0 |
| `src/components/shared/Footer.astro` | +1/-0 |

Two new components, one new page, and a net deletion on the newsletter page. The `Header.astro` change also fixed a stale active-state check that was comparing `/card` against `/card/`.

## The gap this closed

This is the part worth reading, so it gets the most words.

Yesterday's devlog ended with a site that had content and no funnel. The numbers were measured on live HTML at 2026-12-14 12:35 UTC and they were ugly: the homepage and `/services/` had zero Calendly links, zero forms, zero inputs, zero mailto, and `/contact/` returned 404. A blog post used as a control already carried 1 Calendly link. The content was converting and the storefront was not.

| Page | Before (2026-12-14 12:35 UTC) | After (2026-12-15 23:06 UTC) |
|---|---|---|
| `/` | 200, 0 calendly, 0 forms, 0 inputs, 0 mailto | 200, 1 calendly, 1 form, 1 H1 |
| `/services/` | 200, 0 calendly, 0 forms, 0 inputs, 0 mailto | 200, 1 calendly, 1 H1 |
| `/contact/` | 404 | 200, 2 calendly, 2 mailto, 1 form, 1 H1 |
| `/newsletter/` | 200, 1 form | 200, 1 form |
| `/thank-you/` | 200 | 200 |

Every non-blog session used to dead-end. Now the two highest-internal-link pages carry a booking path above the fold.

The conversion bet is in `HomeHero.astro`. The old primary button was "Work With Me" pointing at `/services/`, which is a browse page, not a decision. The new primary is the booking CTA. `/services/` is demoted to an outline button relabeled "See Services & Pricing", and "Follow My Builds" dropped from `btn-outline btn-accent` to `btn-ghost`. I would rather send a warm visitor straight to a calendar than to a pricing grid they have to read twice.

## One CTA component, not three copies

The engineering takeaway is the reusable part.

`BookingCta.astro` imports `INTRO_CALL_URL` from `src/consts.ts` (`https://calendly.com/baileyburnsed/15min`, line 14) and takes four props. Every instance carries the same tracking attributes with different values, so one link definition gives you per-page, per-slot attribution:

```astro
---
interface Props {
  source: string;
  placement: string;
  label?: string;
  variant?: 'primary' | 'outline';
}

const { source, placement, label = 'Book a 15-min call', variant = 'primary' } = Astro.props as Props;
---

<a
  href={INTRO_CALL_URL}
  target="_blank"
  rel="noopener noreferrer"
  data-track-event="book_call_click"
  data-track-source={source}
  data-track-placement={placement}
  data-track-label="book-15min-call"
>
  {label}
</a>
```

Three call sites, three placements: `home_hero_book_call`, `services_hero_book_call`, `contact_hero_book_call`. No copy-pasted Calendly URLs to drift out of sync.

`NewsletterInlineForm.astro` does the same job for email capture. The form that already worked on `/newsletter/` got extracted into one component, and `newsletter.astro` lost 33 lines of duplicated markup and now renders the component. The homepage email section is a new 16-line wrapper around it. That is a real de-duplication, not a rewrite.

## What the live HTML actually says

Measured on served HTML between 23:06 and 23:08 UTC, after the merge:

| Page | Title | Description | H1 | Calendly | Mailto | Forms | `utm_` |
|---|---|---|---|---|---|---|---|
| `/contact/` | 43 chars | 140 chars | 1 | 2 | 2 | 1 | 0 |
| `/` | 68 chars | 144 chars | 1 | 1 | 0 | 1 | 0 |
| `/services/` | 28 chars | 204 chars | 1 | 1 | 0 | 0 | 0 |
| `/newsletter/` | 51 chars | 141 chars | 1 | 0 | 0 | 1 | 0 |

`/contact/` also serves a canonical pointing at `https://baileyburnsed.dev/contact/` and BreadcrumbList JSON-LD (Home, then Contact). Zero em dashes and zero en dashes on all four pages.

`https://baileyburnsed.dev/sitemap-0.xml` returns 200 with 274 `<loc>` entries, and `/contact/` is one of them. PR #208's body reported 259 pages from `npm run build`. Those two numbers measure different things: built pages versus sitemap URL entries. I am not treating them as the same count.

## The honest ledger: three things that are not done

1. **Yesterday's devlog still 404s.** `https://baileyburnsed.dev/blog/daily-devlog-2026-12-14/` returns 404. The markdown exists only as an untracked working-tree file. The local branch `seo-geo/daily-devlog-2026-12-14` was never pushed, and its tip (`bdb28d3f`) does not contain that file. I drafted it and never shipped it.
2. **Today's tech brief also 404s.** `https://baileyburnsed.dev/blog/daily-tech-news-2026-12-15-skydive-computer-use-approval-gates/` returns 404, same reason: untracked file, local-only branch.
3. **[Issue #188](https://github.com/Burnsedia/burnsedia.github.io/issues/188) is open with 0 of 4 checklist items checked.** PR #208 delivered the booking CTA. It did not deliver Stripe Payment Links, the 3-question Calendly intake, the Unlimited Dev capacity badge, or the `/products/` reorder. #208 did not close #188.

One more measured observation, not a defect claim: the live `/services/` title tag is 28 characters and its meta description is 204 characters. Both sit outside typical SERP display ranges. That is an open item, not a penalty.

## One note I checked and am not calling a bug

`NewsletterInlineForm.astro` carries `data-netlify="true"` on the form. The served HTML on `/`, `/contact/`, and `/newsletter/` has 0 occurrences of it, while the hidden `<input type="hidden" name="form-name" value="newsletter">` is present on all three.

An Internet Archive snapshot of `/newsletter/` from 2026-06-17, months before this PR, shows the same thing: 0 `data-netlify`, 1 `form-name`. So this is not a regression from #208. I did not test whether submissions actually land, so I am not claiming anything about that either.

## What is next

Short list. Nothing is queued that is not already a public commit.

- [Issue #188](https://github.com/Burnsedia/burnsedia.github.io/issues/188) is the obvious next block: Stripe Payment Links, 3-question Calendly intake, capacity badge.
- Ship the two posts that are sitting untracked in my working tree. Drafted is not shipped.
- 7 open issues total, including [#191](https://github.com/Burnsedia/burnsedia.github.io/issues/191) on hero motion restraint.

## Work with me

Three ways in, all async, all tracked in writing. Work runs through Trello and Loom, never a standing meeting.

- **Production AI Agent Setup, from $1,500 one-time.** Starter VPS is $1,500 (3 business days, 1 live workflow, 30-day warranty). Production Stack is $2,500 (5 business days, up to 3 live workflows, backups and alerts). Managed Upkeep at $750 per month adds 1 new workflow or custom MCP tool every month. Start at [/services/ai-agent-setup/](/services/ai-agent-setup/).
- **IronSource Audit, from $750 one-time.** Best if you are launching an AI-built app and want the weak spots ranked before users find them. 48 to 72 hour async turnaround, line-by-line repo review, P0/P1/P2 report, 15 to 20 minute Loom walkthrough. Credited 100 percent toward Month 1 of Unlimited Dev if you start within 14 days. See [/services/ironsource-audit/](/services/ironsource-audit/).
- **Unlimited Dev Partner, $4,000 per month.** Onshore senior dev on Trello, month to month, zero lock-in. I cap this at 2 active clients total, so the slot math is real. See [/services/unlimited-dev/](/services/unlimited-dev/).

If none of those fit yet, the 15-minute scoping call is free and you get a straight answer. That is the same CTA this PR shipped, and it is on the [contact page](/contact/) now.

Repo for today: [Burnsedia/burnsedia.github.io](https://github.com/Burnsedia/burnsedia.github.io).
