---
title: "Private AI Client Intake for Law Firms: What Stays on Your Server"
description: "How a small law firm runs AI client intake without sending privileged material to a public chatbot. What stays on your server, what the ABA confidentiality rules require, real setup cost, and the workflow that pays back first."
seoTitle: "Private AI Client Intake for Law Firms (2026): Self-Hosted"
seoDescription: "How a small law firm runs AI client intake without sending privileged material to a public chatbot. What stays on your server, ABA rules, real cost."
pubDate: "2026-12-14"
heroImage: "/opensourcesoftware-preview.png"
tags: ["law firms", "ai agents", "client intake", "self-hosted", "confidentiality", "atlanta", "legal tech"]
schema: "article"
faq:
  - question: "Can a law firm use AI without risking client confidentiality?"
    answer: "Yes, inside a governance framework. In practice that means tools with contractual no-training guarantees, data isolation, and role-based access, informed client consent where required, and a firm policy that bans pasting privileged material into public consumer AI. A self-hosted agent running on a server you own is the strongest version of that, because the intake records, the logs, and the workflow live on your infrastructure. It is not a substitute for a written AI policy or for client consent where the rules require it."
  - question: "What does self-hosted AI mean for attorney-client privilege?"
    answer: "It removes one specific risk, not all of them. A self-hosted agent keeps the client records, the intake transcripts, and the logs on your server instead of a vendor's. The text of each task still goes to whichever model you point at, so that provider's terms and data-processing agreement still apply. Privilege analysis is fact-specific under Model Rule 1.6 and Formal Opinion 512, and this page is not legal advice. Talk to your ethics counsel about your specific configuration."
  - question: "Does a self-hosted AI agent train on our client data?"
    answer: "Not if you configure it correctly. The agent runtime does not train on anything. The model provider is the party that matters, and your LLM account is yours, so you pick the terms. The first thing I do on a legal deployment is check the provider's data-retention and no-training terms and write them into the data-handling summary. If you cannot get a contractual no-training guarantee from the provider you chose, that is a finding, not a detail."
  - question: "How much does private AI intake cost for a small law firm?"
    answer: "$1,500 one-time for a Starter VPS setup with one live intake workflow, delivered in 3 business days with a 30-day warranty. $2,500 for the Production Stack with up to 3 workflows, backups, and alerts. Running cost is about $15 to $50 a month for the server and tokens. Optional Managed Upkeep is $750 a month and includes one new workflow or custom tool every month. The SaaS receptionist alternative is roughly $197 to $797 per month, and it is a per-month cost that never ends."
  - question: "Can an AI agent run a conflict check?"
    answer: "It can prepare one, and it should not decide one. The agent can pull the party names from an intake record, search your matter database, and hand a partner a short list of possible matches with the source records attached. The determination of whether a conflict exists is a legal judgment, so a human makes it. If a vendor tells you their AI clears conflicts on its own, that is the sentence to ask them to put in writing."
  - question: "What happens to our data if we cancel?"
    answer: "You keep all of it, because it was never on my servers. The VPS is your account, the LLM account is your account, the Docker Compose repo and the runbook are yours, and the logs sit on your machine. There is nothing for me to delete and nothing for you to export. If you cancel Managed Upkeep, the agent keeps running and you take over the maintenance."
---

**TL;DR:** A self-hosted intake agent keeps the client records, the transcripts, and the logs on a server you own. What still leaves the building is the text of each task, which goes to whichever model you pay for, so that provider's no-training terms are the thing to read. Build after-hours call and form capture first. Keep conflict determinations and any legal opinion human. Cost is $1,500 one-time plus about $15 to $50 a month.

Most pages ranking for this fall into one of two piles. One pile lists AI receptionist vendors. The other pile writes about compliance and never says what to build or what it costs. Nobody joins the two.

So this page does the join: where the data actually goes, which workflow pays back first, what stays human, and the price.

## The confidentiality question, answered plainly

When someone pastes a client document into a consumer chatbot, three things happen that matter to a firm.

1. **The text goes to a third party's servers.** It is now subject to their terms, their retention window, and their security posture, not yours.
2. **It may become training data.** [ABA Formal Opinion 512](https://www.acc.com/sites/default/files/2024-08/2024.07.29-ABA-formal-opinion-512.pdf), issued July 29, 2024, says lawyers must understand whether a generative AI tool is "self-learning" and will send confidential information back to the system's database. Because most such systems are self-learning, the opinion says a healthy skepticism about disclosing any client information is warranted.
3. **Informed consent may be required before you input it.** Opinion 512 is direct that boilerplate consent in an engagement letter is not sufficient. [LeanLaw's summary of the opinion](https://www.leanlaw.co/blog/what-are-the-data-privacy-implications-of-using-ai-tools-with-confidential-client-information/) puts it the same way: the consent must be informed, and generic engagement-letter language does not get you there.

A self-hosted agent changes the shape of that problem without dissolving it. The runtime, the intake records, the transcripts, the logs, and the workflow code live on a VPS in your name. The model is still rented, by the token, from Anthropic, Google, OpenAI, or an open-model host. The task text still goes there.

That is why the first thing I do on a legal deployment is not install anything. It is read the model provider's data-retention and no-training terms and write them into a one-page data-handling summary. If a provider will not give you a contractual no-training guarantee, that is the finding. Everything else is downstream of it.

If you need the model itself on your hardware, that is a different build: a GPU, a local model, and a real trade in speed and quality. For a small firm that is usually the wrong trade. The practical middle is a self-hosted agent with a contracted cloud model.

## Where the data goes, by type

This is the table to screenshot.

| Data | Public consumer chatbot | Legal SaaS AI | Self-hosted agent on your VPS |
|---|---|---|---|
| Client names and matter details | Leaves your control, subject to the vendor's terms | Leaves your control, under a BAA or DPA | Stored on your server; logs stay there |
| Intake transcripts and call notes | Leaves your control | Leaves your control | Stored on your server |
| The task text sent to the model | Yes | Yes | Yes. This is the one line that does not change |
| Vendor training on your data | Depends on the plan and terms | Usually contractually prohibited | Depends on the model provider you pick, so read it |
| Retention window | Their policy | Their policy | Your disk, your retention rule |
| Who can be compelled to produce it | The vendor, under their process | The vendor, under their process | You, directly. There is no intermediary holding a copy |
| Audit trail | Theirs | Theirs | Yours, on your box |
| What happens when you cancel | Ask them | Ask them | Nothing to delete. It was always yours |

Read the "who can be compelled to produce it" row carefully, in both directions. Having no intermediary is an ownership benefit and a responsibility. If a subpoena arrives, it arrives at you, and you answer it with your own records. That is the correct posture for a firm, and it is also work.

## What I found scanning 108 law firms

Aggregate numbers only, generated 2026-12-14 from my own lead dataset. Zero firm names, zero domains, zero PII.

| What I measured | Result |
|---|---|
| Law firms sampled | 108 |
| Deep tech scans completed | 108 |
| Running a modern operations stack | 2.8% (3 of 108) |
| Have a team page on their site | 8.3% (9 of 108) |
| Actively hiring operations staff | 0.0% |
| Verified business email reachable | 14.8% (16 of 108) |

**Sample caveat:** 108 firms, one scan pass each, from my own dataset. Not an industry rate. It describes the pool I can see.

The reading: the firms in this pool are not running modern intake tooling, and they are not hiring someone to run it. Intake is a partner or an assistant doing it between other work, which is exactly when a call at 9 p.m. goes to voicemail.

## The intake workflow that pays back first

Build these in order. Each is a separate, measurable step.

**1. After-hours call and form capture.** This is the one. A prospective client who fills in a form at 10 p.m. has already contacted two other firms by 8 a.m. The agent's job is narrow: acknowledge within a minute, capture name, matter type, and a safe callback window, and put a clean record where the right person sees it at 7 a.m.

What the agent must not do on this step is give legal advice, quote a fee, or assess whether the firm should take the matter. Capture and route. That is the whole job.

**2. Conflict-check preparation.** The agent extracts the party names from the intake record, searches the matter database, and produces a short list of possible matches with the underlying records attached. A human decides whether a conflict exists. The agent saves the searching, never the judgment.

**3. Document chasing.** The engagement letter, the ID, the records release. The agent knows what is outstanding and drafts the nudge. Run it in draft mode.

Notice what all three have in common: the agent does retrieval, drafting, and routing. It does not decide anything that creates a legal consequence.

## What stays human, permanently

- **The conflict determination.** Preparation yes. Decision no.
- **Any legal opinion, assessment, or advice.** Including "is this a case we should take."
- **Fee quotes.** A wrong number in a written quote is a problem you will be explaining later.
- **Anything sent to a court, an opposing party, or a regulator.**
- **Client consent conversations.** If a client asks whether you use AI on their matter, a human answers.

The test I use: if getting it wrong creates a legal consequence or a client relationship problem, a human does it. If getting it wrong creates a slightly awkward email, the agent can draft it.

## Real cost

| Item | Price | What is included |
|---|---|---|
| Starter VPS setup | $1,500 one-time | Hardened VPS with Docker, TLS, firewall; Hermes or OpenClaw runtime with isolated secrets; hard spend caps set before go-live; 1 live intake workflow, runbook, Loom handoff, 30-day warranty |
| Production Stack | $2,500 one-time | Everything above plus up to 3 workflows, automated backups, healthchecks, log rotation, failure alerts |
| Running cost | About $15 to $50/mo | Small VPS plus modest token use. Software is MIT licensed, so no licence fee |
| Managed Upkeep | $750/mo, optional | Security updates, tuning as models change, 1 new workflow or custom tool per month, uptime and spend monitoring |
| Written data-handling summary | Included | What stays on the server, what is sent to the model, what is logged, and the provider's terms |

For comparison, the SaaS receptionist market for law firms runs roughly $197 to $797 per month, and that is a cost that never ends and a platform you do not own. Both models are defensible. The seat is faster to start. The owned stack wins when the workflow has to touch your matter data and your own rules.

Full tier detail is on the [Production AI Agent Setup page](/services/ai-agent-setup/).

## The short version

Read the model provider's terms before you buy anything. Build after-hours capture first. Keep every conflict determination and every legal opinion human. Then the cost is $1,500 one-time and about $15 to $50 a month.

For the infrastructure question, [Hermes Agent vs OpenClaw vs n8n](/blog/hermes-vs-openclaw-vs-n8n-2026/) covers which runtime belongs on a business network and how each handles isolation. For the general pricing picture, see [what a private AI agent actually costs a small business](/blog/true-cost-private-ai-agent-small-business-2026/). My data and IP terms are on the [legal page](/legal/).

I am an Atlanta AI systems engineer. If you are a firm in Atlanta or the Southeast, [book a 15-minute call. Bring your intake process and you get a fixed price and a written data-handling summary.](https://calendly.com/baileyburnsed/15min)

*This page is engineering information, not legal advice. ABA Formal Opinion 512 and state bar guidance govern how your firm uses generative AI. Consult your ethics counsel about your configuration and your client-consent language.*
