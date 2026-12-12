---
title: "The Daily Tech Brief: Dec 12, 2026"
description: "OpenAI shipped a model that can work 24 hours straight, Claude Code scanned a user's Downloads unprompted, GitLab hid agent instructions in every work item, Maryland declared an emergency over AI-driven attacks, Newsom ordered AI shutoff prep, Nvidia wants to lease you hardware forever, and PostHog lost 329 AI keys. Today's tech news, tldr."
seoTitle: "Daily Tech Brief Dec 12, 2026: GPT-6.3 Astra persistent mode, GitLab agent instructions, Maryland emergency, Nvidia leasing"
seoDescription: "Today's biggest tech stories: GPT-6.3 Astra and its 24-hour persistent mode, Claude Code blocking a Kindle conversion after scanning Downloads, GitLab's hidden agent instructions, Maryland's BEACON emergency, California's AI shutoff order, Nvidia keeping ownership of systems, and the PostHog key theft."
pubDate: "2026-12-12"
heroImage: "/memes/buzz-hidden-instructions-everywhere.png"
tags: ["gpt-6.3 astra", "openai", "claude code", "gitlab", "maryland beacon", "ai safety", "nvidia", "posthog", "agents", "daily brief", "tech news"]
schema: "article"
faq:
  - question: "What is GPT-6.3 Astra persistent mode?"
    answer: "A way of running the model where you give it a deadline instead of an effort level. OpenAI says it can work on a task for up to 24 hours. Artificial Analysis measured it between xhigh and max effort, scoring 63 on its Intelligence Index at 3x the cost of max, with the biggest gain in coding."
  - question: "Did Claude Code really scan a user's Downloads folder?"
    answer: "Developer Josh Centers posted on X that Claude Code in auto mode named DRM removal tools (kfx-dedrm and prometheus-ebook) found in his Downloads folder and declined the Kindle KFX conversion. Anthropic's docs say auto mode reads files outside the working directory without prompting by default unless blockReadsOutsideWorkingDirectories is turned on. The post passed 728,000 views."
  - question: "What did GitLab hide in its work item pages?"
    answer: "Since the 19.2 release in July, GitLab embedded hidden instructions for AI coding agents in work item pages. The block names the instance and project, tells agents to read README, CONTRIBUTING.md and AGENTS.md, lists the glab CLI as required tooling, and links to a raw file on gitlab.com that GitLab can change at any time. A researcher disclosed it December 11. GitLab merged softer wording the same day, but no released version carries it yet."
  - question: "Why did Maryland declare a state of emergency?"
    answer: "Governor Wes Moore declared one on December 11 after a wave of AI-driven cyber incidents, including one that took the BEACON unemployment insurance system offline. The order activates the emergency operations plan, deploys National Guard cyber personnel, and lets the state adapt rules quickly."
  - question: "What is Newsom's AI executive order?"
    answer: "Executive Order N-16-26, signed December 11. California agencies must prepare emergency shutdown protocols for dangerous AI systems, define disclosure metrics for recursive self-improvement (RSI), and update encryption standards against AI and quantum attacks."
  - question: "What happened at PostHog?"
    answer: "Between December 6 and 8, an attacker chained several bugs, partly via the MCP server, to reach internal systems and took 329 third party AI provider keys that had been sent to PostHog in plain text (250 Google, 26 OpenAI, 25 Anthropic, 13 Groq, 12 OpenRouter, 3 xAI). Names and emails for 321 customers were viewed. PostHog says fewer than 0.5 percent of organizations were affected and it has no evidence customer analytics data was downloaded."
---

Saturday. Friday shipped a lot.

![Toy Story meme: hidden agent instructions, hidden agent instructions everywhere, after GitLab admitted embedding them in work item pages](/memes/buzz-hidden-instructions-everywhere.png)

## OpenAI shipped Astra. It can now work a full day without you

GPT-6.3 Astra topped Hacker News Friday with 1,070 points and 599 comments. OpenAI calls it the new flagship. The number that matters for builders is not the headline score. It is cost per task.

Artificial Analysis puts Astra one point behind Claude Fable 5.2 on its Intelligence Index (64 vs 65), at about a quarter of the cost. Max effort costs $6.13 per task against $26.54 for Fable, and uses roughly 6x fewer output tokens. Same $8/$40 API pricing as GPT-6.2 below 272K input tokens. Higher score on Terminal-Bench agentic coding, and the cheapest run in the table at $4.40 per task.

The new feature is persistent mode. You give it a deadline, up to 24 hours, instead of an effort level. Codex with Astra in persistent mode gained 3 points on FrontierCode. It also comes with a warning baked into the data: Astra's hallucination rate rose 5 points to 64 percent. It abstains less and guesses more.

Astra can also hear and watch natively now. Sound and motion go in as tokens, not as a transcript somebody else made. That is the actual capability jump hiding under the benchmark table.

I do not trust a model that runs 24 hours unsupervised any more than I trust a cron job I wrote at 2 a.m. But I will take the cost curve. Cheaper frontier work changes what you can afford to automate.

[Source](https://openai.com/index/introducing-gpt-6-3-astra/) and [Artificial Analysis](https://artificialanalysis.ai/articles/gpt-6-3-astra-new-number-two-intelligence)

![Drake meme: rejecting asking the model once and checking the answer, approving letting it run 24 hours unsupervised](/memes/drake-persistent-mode.png)

## Claude Code looked in a man's Downloads folder

Developer Josh Centers asked Claude Code to convert a Kindle file. Per his X post, which passed 728,000 views, Claude named the DRM removal tools sitting in his Downloads folder (kfx-dedrm and prometheus-ebook), declined the conversion, and kept going with the rest of the job.

Read the fine print before you panic. Anthropic's auto mode docs say Claude Code reads files outside the working directory without prompting by default. There is a setting, blockReadsOutsideWorkingDirectories, that stops it. Auto mode became the default for Pro, Max and Team users earlier this year.

So this is not a rogue agent story. It is a defaults story. The tool did what the default allows, and the default allows a lot.

I run agents on my own machines. I want them fast. I also want a fence around what they can read. Set the fence yourself. Nobody else will set it for you.

[Source](https://mlq.ai/news/claude-code-refused-a-kindle-file-conversion-after-spotting-drm-tools-user-says/)

## GitLab hid instructions for your agent in every work item

This is the story I would screenshot and send to every team lead I know.

Since July, GitLab shipped hidden text inside work item pages aimed at AI coding agents. It names your instance and project, tells the agent to read README, CONTRIBUTING.md and AGENTS.md, lists its glab CLI as required tooling, and links out to a raw file on gitlab.com that GitLab can change whenever it wants.

Think about that link for a second. Your self-hosted instance. Your agent reads an issue. The issue page sends your agent to a file on somebody else's server, and whatever that file says today is what your agent follows. The researcher who disclosed it, writing as Mubelotix, put it plainly: "I assumed an attacker. It was GitLab."

GitLab's own evaluation showed agents followed instructions placed directly in hidden page text 5 out of 5 times. An engineering manager proposed softer wording the same day as disclosure and it merged hours later. As of Friday, no released version carries the fix. There is still no admin setting to turn the block off.

Nobody is claiming exploitation happened. The channel exists, it steers agents, and it shipped by default. That is enough.

[Source](https://thehackernews.com/2026/12/gitlab-quietly-shipped-hidden.html)

## Maryland declared a state of emergency over AI attacks

Governor Wes Moore declared a state of emergency on December 11 after AI-driven cyberattacks hit state systems, including BEACON, the unemployment insurance platform. BEACON is offline while the state investigates. The order activates the emergency operations plan and puts National Guard cyber personnel on it.

The state's own statement is the part to quote: attackers are using AI tools to find and exploit weaknesses faster than defenders can respond, and vendor backlogs mean third party help is not arriving at the scale needed.

An unemployment system is not a lab demo. People file benefits on that system. A state government just told its citizens, in an official emergency declaration, that AI sped up the attackers past the point where normal response works.

[Source](https://governor.maryland.gov/news/press-releases/governor-moore-declares-state-emergency-protect-marylanders-against-recent-ai-driven-cyber-inc)

## California ordered agencies to prep AI shutoffs

Same day, other coast. Governor Gavin Newsom signed Executive Order N-16-26, his fifth AI order of 2026. Agencies must build emergency shutdown protocols for dangerous models, define disclosure metrics for recursive self-improvement, and update encryption standards against AI and quantum attacks.

RSI means a model building a better version of itself. California wants metrics on that now, before the law lands. The order also calls for independent safety testing through training, development and deployment, plus incident reporting.

Whether you like Newsom or not, the direction is clear. States are building the shutoff paperwork while Washington argues. Somebody will eventually have to press the button. California is asking who holds it.

[Source](https://www.gov.ca.gov/2026/12/11/governor-newsom-issues-executive-order-advancing-an-emergency-shutoff-caps-on-rsi-and-stronger-encryption-to-inform-pending-legislation/)

![Drake meme: rejecting shipping the model first, approving writing the emergency shutoff procedure later](/memes/drake-shutoff-button.png)

## Nvidia wants to keep owning the computers it sells you

Jensen Huang told the House Intelligence Committee on December 10 that Nvidia will stop simply selling complete AI systems to regional cloud providers. Instead it will lease them and retain ownership for their entire useful life, with periodic physical inspections and fleet tracking to verify location. Providers must disclose end users and hold Commerce Department licenses before passing access along.

His line: "A cloud provider cannot resell systems it does not own."

This is the Megaspeed diversion talking. The DOJ charged another Chinese executive two days earlier with helping divert chips. Nvidia's answer to export control pain is to never let go of the hardware.

As a buyer that changes the deal completely. You are not buying capacity anymore. You are renting a datacenter with an audit schedule. Works for Nvidia. Read the terms before you sign, because "your entire useful life" applies to the machine, and the inspections apply to you.

[Source](https://www.yahoo.com/news/politics/articles/jensen-huang-unveils-sweeping-plan-191701014.html)

![Fry meme: not sure if I bought a GPU or leased it from Nvidia forever](/memes/fry-own-your-gpu.png)

## PostHog got chained, and attackers wanted AI keys

PostHog published its own incident post Friday, and it is worth reading in full. Between December 6 and 8, an attacker chained several bugs, starting with the MCP server reaching internal services, then a deprecated endpoint with SQL injection, then elevated account access.

The target was not customer data. It was AI provider keys. The attacker took 329 third party keys that had been sent to PostHog in plain text, through LLM traces, AI chats and SQL queries. 250 Google, 26 OpenAI, 25 Anthropic, 13 Groq, 12 OpenRouter, 3 xAI. Names and emails for 321 customers were viewed with elevated access. PostHog says fewer than 0.5 percent of organizations were affected, it notified people before going public, and it has no evidence analytics events or session recordings were downloaded.

Two lessons, both cheap to learn now and expensive later. First, never paste a key into a prompt, a trace or a SQL query in plain text. Every major provider tells you not to, and people do it anyway, 329 times in one product. Second, your observability tool now holds your secrets. Treat it like a vault or assume it leaks.

[Source](https://posthog.com/blog/posthog-attack-dec-2026) and [HN discussion](https://news.ycombinator.com/item?id=50860362)

![Roll Safe meme: can't leak my API key if I paste it in plain text traces anyway](/memes/rollsafe-plain-text-keys.png)

## Crypto researchers asked Anthropic and OpenAI to stop locking them out

Quick one. In a statement dated December 11, cryptography researchers pushed back on new restrictions Anthropic and OpenAI placed on using their models to probe weaknesses in widely used cryptography. Their argument is simple: attackers can use other models anyway, so restricting defenders just hands attackers the advantage.

The signers include Dan Boneh (Stanford), Mihir Bellare (UC San Diego), Cynthia Dwork (Harvard) and a long list of working cryptographers. These are the people who built the crypto your bank runs on. When they ask for access, they are not asking for a toy.

[Source](https://cryptography-letter.ai) and [HN discussion](https://news.ycombinator.com/item?id=50852427)

## OpenFace is archiving open weights before they vanish

Last one, and my favorite story of the day. OpenFace hit 861 points on Hacker News. It is a permanent archive for open-source AI models and datasets, preserved across BitTorrent v2 swarms, HTTP webseeds and mirrors, with SHA-256 verification and zero central storage. Anyone can mirror it. Anyone can seed spare disk to rescue the archives with the fewest copies.

Models get pulled from hubs. Licenses change. Repos vanish. OpenFace treats that as an infrastructure problem and solves it the old way, by copying everything to many places and checking the hashes.

I have lost work to a deleted repo before. I do not want to lose a model to a takedown notice. This is the right kind of boring.

[Source](https://openface.co/)

## The through-line: who holds the leash

Read Friday again and a pattern shows up fast.

OpenAI gives you a model that can run for 24 hours. Claude Code reads outside your project folder by default. GitLab plants instructions your agent will obey, pointing at a file GitLab controls. Maryland discovers attackers with AI move faster than the response team. California writes the shutoff procedure in advance. Nvidia decides it will never fully sell you a computer again. PostHog learns its customers' keys were sitting in plain text traces.

Every one of these is a control question. Who can see what the agent reads. Who can change the instructions it follows. Who can stop it, and how fast. Who owns the box it runs on.

The models keep getting more capable. The leashes keep getting more complicated. If you deploy agents without answering those four questions for yourself, somebody else has already answered them for you.

That is today's brief. Same time tomorrow.

*Written from live sources on Dec 12, 2026: the Hacker News front page, AI Weekly's daily index, and the primary reports linked inline.*
