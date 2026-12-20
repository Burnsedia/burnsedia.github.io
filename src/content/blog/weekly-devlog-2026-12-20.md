---
title: "Weekly Devlog, Dec 13 to Dec 20: Every Repo Grew a Gate Before It Grew a Feature"
description: "43 commits across 6 active repos in 7 days. A test runner that actually discovers tests, a deterministic gate layer, spec amendments before feature code, and one real conversion path on the site."
seoTitle: "Weekly Devlog Dec 13-20: Gates, Not Features"
seoDescription: "43 commits across 6 repos in 7 days. Test gates, deterministic gates, spec gates, and one conversion path. What actually shipped, and what did not."
pubDate: "2026-12-20"
heroImage: "/opensourcesoftware-preview.png"
tags: ["devlog", "building in public", "weekly devlog", "engineering process", "burnsedia"]
schema: "article"
faq:
  - question: "What does a week of devlog work look like when almost nothing user-visible ships?"
    answer: "It looks like 43 commits across 6 active repos where only one lane, the public site, shipped something a stranger could click. The other five lanes added enforcement: test discovery, deterministic gates, spec amendments, universal skill packs, and scaffolding. Gates are invisible to users and they are the reason the next feature does not break quietly."
  - question: "Why add gates before features in a new repo?"
    answer: "Because a green checkmark that means nothing is worse than a red one. A test suite that cannot discover tests passes forever. In the new inference engine repo the first real fix was enabling CTest so the dev preset actually finds the core test, then repairing CI with a real setup action and a no-device probe path."
  - question: "How do you run CUDA CI when the runner has no GPU?"
    answer: "You stop pretending. A GPU-less runner proves the code compiles, nothing more. So the pipeline got a CUDA smoke preset plus an explicit no-device probe path, which is a deliberate code path that runs without a GPU instead of a test that silently skips. Green CI then means what it says."
  - question: "Why amend a spec instead of just fixing the code?"
    answer: "Because tests written before a decision become the bug after it. The publishing engine lane spent the week amending specs 01 through 13 and rewriting the spec as a living v3 document with a changelog and a dropped-decisions section. That audit surfaced a critical frontend platform leak and a high-severity test rewrite for tests that encoded pre-decision behavior."
  - question: "What is the first security check a code-generation tool needs?"
    answer: "Path containment on every output path. If a tool writes files from input paths, one unchecked join is path traversal, arbitrary file read, and in the worst case a self-reference loop that eats disk. A red-team review of the client code-generation lane found exactly that, and it is filed as an open issue, not fixed yet."
  - question: "How many commits a week is normal for a solo engineer running multiple repos?"
    answer: "There is no normal. This week was 43 commits across 6 repos, and most of them were specs, gates, and scaffolding. Commit count measures churn, not progress. A week with 43 commits and zero gates would be worse than this one."
---

**TL;DR:** 43 commits across 6 active repos from Dec 13 to Dec 20. Only 1 lane shipped something a stranger could click: the public site, with 11 commits. The other 5 lanes added enforcement. A test runner that actually discovers tests, a deterministic gate layer, spec amendments before feature code, universal skill packs, and one scaffolded inference engine. Gates compound. Features expire.

This was a build week, not a launch week. I am going to be blunt about the split, because the honest version of a devlog is more useful than a highlight reel.

## The week in one ledger

| Lane | Commits | What shipped |
|---|---|---|
| Public site (baileyburnsed.dev) | 11 | Conversion path (booking CTA, homepage email capture, real contact page), 22 legacy 301 redirects, weekly and evergreen posts |
| Publishing engine (private product) | 15 | Specs 01 through 13 amended, spec rewritten as a living v3 document with changelog and dropped-decisions section |
| Client code generation (private client) | 10 | Deterministic gate layer, gated workflow orchestrator, 23-schema STAGE 0 manifest, 2 parser fixes, 7 issues filed |
| Inference engine (new, private) | 3 | Scaffold, CI, specs, contracts, issue plan, CTest discovery, GPU-less probe path |
| Agent skills library (private) | 2 | Restructured into 8 universal skill packs, deduped, host bindings stripped, Rust QA gate |
| Craft mastery hub (private) | 2 | Scaffold plus multi-profile Hermes setup and indexed atomic notes |

Six lanes, 43 commits. Five of those lanes are private, so I am keeping them at the level of lessons and shipping progress. No repo names, no source, no internal URLs.

## Gate 1: a test suite that cannot discover tests is theater

The new inference engine repo is a C++17/CUDA project, and it went from nothing to scaffolded in 3 commits: project structure, CI, specs, contracts, and an issue plan.

Then the interesting part. The test preset did not actually discover the core test. CTest was configured in a way that looked fine and ran nothing. So the first real work was enabling discovery, then fixing CI with a real setup-cmake action instead of a hope, a CUDA smoke preset, and a no-device probe path.

Here is the lesson I keep relearning. Green CI on a runner with no GPU only proves the code compiles. If your pipeline pretends to test CUDA and the runner has no device, you get a checkmark for free. I would rather have an explicit no-device path that runs real logic than a test that silently skips and reports success.

That is the difference between a gate and a decoration.

## Gate 2: deterministic gates in a generator pipeline

The client code-generation lane had the busiest week of any private repo: 10 commits.

What landed:

- A deterministic gate layer, so generated output has to pass defined checks before it moves on
- A gated workflow orchestrator that runs those checks in order
- A STAGE 0 manifest covering 23 schemas, generated rather than hand-maintained
- Two parser fixes: a first-occurrence property merge bug, and a universal-type capture bug

Then the red-team review came back and found something worth taking seriously. Path traversal in the output slice path, arbitrary file read, and a self-reference denial of service. It is filed as an open issue. It is not fixed yet, and I am not going to write around that.

If you build any tool that writes files based on input paths, the containment check is day-one work, not hardening:

```python
from pathlib import Path

root = Path(output_dir).resolve()

def safe_out(rel: str) -> Path:
    candidate = (root / rel).resolve()
    if not candidate.is_relative_to(root):
        raise ValueError(f"path escapes output root: {rel}")
    return candidate
```

Resolve both sides, then compare. String prefix checks on raw paths are how `../` walks out of your output directory. The self-reference case is the same bug wearing a hat: a path that points back at its own parent can make a writer loop forever.

The lane ends the week with 7 open issues. That is a good number. Open issues are a list of known unknowns, and a closed one without a fix is a lie.

## Gate 3: amend the spec before you write the feature

The publishing engine lane spent 15 commits almost entirely on documentation and spec amendments, covering specs 01 through 13, plus a rewrite of the spec as a living v3 document with a changelog and a dropped-decisions section.

Why spend a week there? Because the audit of those specs surfaced real defects:

- A critical frontend leak: extra platforms shipped against an explicit three-platform decision
- A high-severity test rewrite, because the tests encoded behavior from before a decision changed
- A high-severity deploy fail-fast gap on legacy schema

That second one is the one that stings. A test can be green, correct, and wrong at the same time. It was written to enforce a decision that no longer exists. Nobody notices until the decision comes back and the test defends the old version of it.

Tests written before a decision become the bug after it. So the spec gets a changelog and a dropped-decisions section, and the tests get rewritten against the current document, not against the ghost of the last one.

## Gate 4: the site finally has a conversion path

This is the only lane where a stranger sees the work, and it got 11 commits.

The conversion PR shipped a booking CTA on the homepage and the services pages, an email capture on the homepage, and a real contact page. Before this, the site had content and no clear next step. That is a brochure. Now there is a path from reading to talking.

The same window added 22 legacy 301 redirects, built from Search Console dead-URL data instead of guesses, plus the weekly and evergreen posts. Redirects are unglamorous and they are how you stop throwing away traffic you already earned.

If you want the current shape of the offers, they live at [baileyburnsed.dev/services](https://baileyburnsed.dev/services/).

## The agent-skills lane got smaller on purpose

2 commits. The skills library got restructured into 8 universal skill packs, deduped, and stripped of host bindings, with a Rust QA gate added.

Net result: fewer files, more reuse. A skill pack that only works on one host is a config file with a nice name. Universalize first, then gate it, or you are testing your own lock-in.

## What is next

- Close the red-team finding in the client code-generation lane (path traversal, arbitrary read, self-reference DoS)
- Clear the critical frontend platform leak in the publishing engine
- Get the GPU-less probe path green in CI, not skipped
- One dependency PR is still waiting, and it is waiting on purpose
- Write next week's post in the same ledger format, so the weeks stay comparable

## Did a week of gates feel productive?

Honestly, no. It felt like nothing happened. There is no screenshot at the end of a week like this. You cannot show someone a test runner that now discovers tests, or a spec with a changelog, and get the same reaction as a new button.

But I have shipped the other kind of week too, the one with lots of visible features and a foundation made of assumptions. The bill for that arrives later, usually from a client, usually at the worst time. This week's output is that the next feature has somewhere solid to land.

Gates compound. Features expire.

## Work with me

Two ways in, both async, both tracked in writing.

**If you are about to launch an AI-built app:** get the weak spots ranked before users find them. The [IronSource Code Quality and Security Audit](https://baileyburnsed.dev/services/ironsource-audit/) starts at $750 one-time, with a 48 to 72 hour async turnaround, a P0/P1/P2 report, and a Loom walkthrough. Credited 100 percent toward Month 1 of Unlimited Dev if you start within 14 days.

**If you want a private AI stack or a senior dev on your roadmap:** [Production AI Agent Setup](https://baileyburnsed.dev/services/ai-agent-setup/) starts at $1,500 one-time for a live workflow on your own server with hard spend caps, and [Unlimited Dev Partner](https://baileyburnsed.dev/services/unlimited-dev/) is $4,000 per month flat, month to month, capped at 2 active clients total.

Book a 15 minute call at [calendly.com/baileyburnsed/15min](https://calendly.com/baileyburnsed/15min) if you want to figure out which one fits. No recurring status meetings. I would rather send you a written update than hold your calendar hostage.

The public site repo is [Burnsedia/burnsedia.github.io](https://github.com/Burnsedia/burnsedia.github.io) if you want to check any of this yourself. Last week's post is [Weekly Devlog, Dec 13](/blog/weekly-devlog-2026-12-13/), and a midweek slice is in the [Daily Devlog, Dec 15](/blog/daily-devlog-2026-12-15/).
