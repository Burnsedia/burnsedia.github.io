---
title: "Self-Hosted AI Agent vs Zapier vs Make: The 12-Month Cost Ledger"
description: "One workload, three billing meters, one annual total. Real Zapier and Make prices read from the vendor pages, the LLM token line nobody prices, and the month a self-hosted agent pays back."
seoTitle: "Self-Hosted AI Agent vs Zapier vs Make: 12-Month Cost 2026"
seoDescription: "Real 2026 Zapier and Make prices, the LLM token line nobody prices, and the month a self-hosted agent pays for itself. One workload, one annual total."
pubDate: "2026-12-14"
heroImage: "/opensourcesoftware-preview.png"
tags: ["ai agents", "self-hosted", "zapier", "make.com", "n8n", "automation pricing", "cost comparison"]
schema: "article"
faq:
  - question: "Is a self-hosted AI agent actually cheaper than Zapier over 12 months?"
    answer: "At 10,000 runs a month with four billable actions per run, yes. Zapier Professional on annual billing is $3,468 for the year. A self-hosted agent on the same workload spends $54 a year on Haiku 5.5 tokens plus 71.88 EUR for the server, so a $1,500 setup finishes the year at $1,554 in USD and comes out $1,914 ahead. At 2,500 runs a month the payback stretches to 11.7 months and the answer stops being obvious."
  - question: "How many Zapier tasks does a four-step workflow burn per run?"
    answer: "Four. Zapier bills per successful action, so a workflow that creates a contact, posts a Slack message, sends an email, and updates a row costs four tasks every time it runs. Triggers, filters, and formatting steps do not count. At 10,000 runs a month that is 40,000 tasks, which puts you on the 50,000-task tier."
  - question: "What does Make cost per 1,000 credits in 2026, and why do older comparisons disagree?"
    answer: "At the 10,000-credit configuration on annual billing, Make lists Core at $12 a month and $1.20 per 1,000 credits, Pro at $21 and $2.10, and Teams at $38 and $3.80. Older articles disagree because Make renamed operations to credits during 2026 and changed its plans several times. Anything above the displayed 10,000-credit configuration has to be derived from the per-1,000 rate, so verify at make.com before you budget."
  - question: "How much do LLM tokens add to a self-hosted agent's monthly bill?"
    answer: "It depends on the model, and it dwarfs the server. At 10,000 runs a month with 2,000 input and 500 output tokens per run, Anthropic Haiku 5.5 costs $4.50 a month and $54 a year. Sonnet 5.5 on the same workload costs $90 a month and $1,080 a year. That is a 20x spread on identical work, so the model choice matters more than the VPS."
  - question: "How many months until a $1,500 self-hosted setup pays for itself?"
    answer: "5.3 months at 10,000 runs a month, measured against Zapier Professional annual billing minus Haiku 5.5 token spend, which is a $284.50 monthly gap. The $2,500 tier repays in 8.8 months on the same workload. At 2,500 runs a month the $1,500 setup takes 11.7 months. Those numbers exclude the 5.99 EUR monthly server, taxes, and the hours you spend maintaining the box."
  - question: "When is Zapier or Make still the right call over a self-hosted agent?"
    answer: "When volume is low, when nobody on your team wants to own a server, when you need the widest app catalog, or when the workflow is deterministic app-to-app glue that needs no judgment. At 2,500 runs a month, Make Core is $144 a year and hard to beat. Zapier also stays correct if you would rather pay a vendor than carry a maintenance burden."
---

**TL;DR:** At 10,000 runs a month with four actions per run, Zapier Professional costs $3,468 a year, Make Core about $576 (derived), and a self-hosted agent $54 in tokens plus a 71.88 EUR server. A $1,500 setup pays back in 5.3 months. At 2,500 runs, payback stretches to 11.7 months and the math stops working.

Most comparisons of this question stop at the sticker price. That is the wrong number. The sticker price is a monthly figure attached to a meter that decides what a month actually costs you, and it ignores the model bill you take on the moment you self-host.

This page fixes one workload and runs it through every meter for twelve months. Every vendor number below was read from that vendor's own pricing page on December 14, 2026.

## One workload, three meters

The workload is an assumption, not a measurement. Change the inputs and every number below moves, which is why the arithmetic is published at the end.

- 10,000 runs per month
- 4 billable actions per run
- 2,000 input tokens and 500 output tokens per run

The three meters are not interchangeable. Zapier bills per successful action, so four actions per run means 40,000 tasks a month. Make bills per credit, and its own FAQ says each module action counts as one credit, so the same workload burns roughly 40,000 credits. n8n Cloud bills per whole workflow execution regardless of step count, so it sees 10,000 executions.

That difference is why the gap widens with volume instead of staying proportional. Which tool you should actually pick is a different question, and [Zapier vs n8n vs Make](/blog/zapier-vs-n8n-vs-make-2026/) already answers it. This page only does the annual ledger.

## The 12-month ledger

Ten thousand runs a month, four billable actions per run, annual billing where a vendor offers it.

| Option | Meter that sets the bill | Monthly | 12-month total |
|---|---|---|---|
| Zapier Professional, 50K tier, annual | 40,000 tasks | $289 | $3,468 |
| Zapier Professional, 50K tier, month to month | 40,000 tasks | $433.50 | $5,202 |
| Zapier Team, 50K tier, annual | 40,000 tasks | $399 | $4,788 |
| Make Core (derived) | 40,000 credits | $48 | $576 |
| Make Pro (derived) | 40,000 credits | $84 | $1,008 |
| Make Teams (derived) | 40,000 credits | $152 | $1,824 |
| n8n Cloud Pro | 10,000 executions | 50 EUR | 600 EUR |
| Self-hosted agent, Haiku 5.5 | tokens plus server | $4.50 plus 5.99 EUR | $54 plus 71.88 EUR |
| Self-hosted agent, Sonnet 5.5 | tokens plus server | $90 plus 5.99 EUR | $1,080 plus 71.88 EUR |

Two things in that table need a warning label.

The Make rows are derived. Make's pricing page displays the 10,000-credit configuration, and its credit slider would not drive to higher volumes in an automated browser. I multiplied the published per-1,000-credit rate by 40. Verify the real figure at make.com before you put it in a budget.

The self-hosted rows keep currencies separate on purpose. The server is priced in euros by Hetzner, the tokens are priced in dollars by Anthropic, and I am not going to invent an exchange rate to make the column look tidy.

## The Zapier ladder, annual and month to month

Zapier's pricing page defaults to yearly billing and labels the discount "Save 33%". Both ladders are real prices, so both are below. Free is $0 for 100 tasks a month, and Enterprise is contact for pricing.

| Tasks per month | Professional, annual | Professional, monthly | Team, annual | Team, monthly |
|---|---|---|---|---|
| 750 | $19.99 | $29.99 | n/a | n/a |
| 1,500 | $39 | $58.50 | n/a | n/a |
| 2,000 | $49 | $73.50 | $69 | $103.50 |
| 5,000 | $89 | $133.50 | $119 | $178.50 |
| 10,000 | $129 | $193.50 | $169 | $253.50 |
| 20,000 | $189 | $283.50 | $249 | $373.50 |
| 50,000 | $289 | $433.50 | $399 | $598.50 |
| 100,000 | $489 | $733.50 | $599 | $898.50 |
| 200,000 | $769 | $1,149 | $999 | $1,499 |

Team costs more than Professional at every task count they share. You are buying shared workspaces and admin roles, not cheaper runs. If you are a solo operator comparing the two, Professional is the line that matters.

Read the page yourself before committing. The static page shows starting prices, and the rest of the ladder only appears once you move the task selector, so prices can shift and my read is dated.

## The billing toggle is worth more than the migration

At the 50,000-task tier, Professional month to month is $433.50 a month and $5,202 a year. The same tier billed annually is $289 a month and $3,468 a year. That is $1,734 a year for the privilege of leaving whenever you want.

You can spend a weekend arguing about self-hosting and not find a cheaper line than that one. Switch the toggle. The saving needs zero engineering, and it lands whether or not you ever move a workflow.

## The Make ladder

Make displays one configuration at a time. At 10,000 credits a month on annual billing:

| Plan | Monthly | Rate per 1,000 credits |
|---|---|---|
| Free (1,000 credits, 15-minute minimum interval between runs) | $0 | n/a |
| Core | $12 | $1.20 |
| Pro | $21 | $2.10 |
| Teams | $38 | $3.80 |
| Enterprise | Custom | n/a |

Make renamed operations to credits during 2026, which is why older comparisons disagree with each other and with this page. Its FAQ also notes that most actions consume one credit while some advanced features consume more, so a workflow with code steps or search modules will run above the simple count.

## The token line nobody prices

Every comparison I read for this query leaves the model bill out. That is the line that decides whether self-hosting is cheap or merely cheaper.

At 10,000 runs a month with 2,000 input and 500 output tokens per run:

| Model | Input rate | Output rate | Monthly | 12-month total |
|---|---|---|---|---|
| Haiku 5.5 | $0.10 per MTok | $0.50 per MTok | $4.50 | $54 |
| Sonnet 5.5 | $2.00 per MTok | $10.00 per MTok | $90 | $1,080 |

Same workload, 20x difference. The server at 5.99 EUR a month does not move the needle next to that. If you self-host, pick the model first and put a hard spend cap on the account before go-live, because an agent that loops overnight is the fastest way to turn a cheap month into an expensive one.

Anthropic also publishes prompt caching read rates below the input rate, which is a further lever on repeat-context workloads. Check the current rate on their pricing page rather than trusting a percentage I wrote down in December.

## Break-even, in months

Turn the ledger into a date. These figures use Zapier Professional on annual billing, subtract Haiku 5.5 token spend, and exclude the 5.99 EUR server, taxes, and maintenance labor.

| Runs per month | Zapier tier used | Zapier monthly | Tokens monthly | Monthly gap | $1,500 setup repays in | $2,500 setup repays in |
|---|---|---|---|---|---|---|
| 10,000 | 50,000 tasks | $289 | $4.50 | $284.50 | 5.3 months | 8.8 months |
| 2,500 | 10,000 tasks | $129 | $1.13 | $127.88 | 11.7 months | 19.6 months |

At 10,000 runs, year one looks like this. Zapier Professional is $3,468. A self-hosted agent on Haiku 5.5 with a $1,500 setup is $1,554. That is $1,914 left over, plus the 71.88 EUR server bill.

At 2,500 runs the honest answer flips. Zapier Professional is $1,548 a year, Make Core is $12 a month and $144 a year at the published 10,000-credit configuration, and a $1,500 build takes most of a year to repay on token savings alone. Make Core is the cheapest line on the board at that volume and a self-hosted agent is not obviously better.

The full breakdown of what a private agent costs to set up and run, including market ranges, lives in [what a private AI agent actually costs](/blog/true-cost-private-ai-agent-small-business-2026/).

## When self-hosting is the wrong answer

I would rather say this now than after you have paid me.

- **Your volume is low.** Under a few thousand runs a month, the payback runs past a year and the cheapest cloud plan wins on arithmetic alone.
- **Nobody wants to own the server.** Patching, backups, model deprecations, and a 3 a.m. failure are real work. If no one on your team will do it, the cloud plan is cheaper than the outage.
- **You need the widest app catalog.** Zapier's library is the largest of the three and Make lists 3,500-plus apps. A self-hosted agent talks to whatever you wire up.
- **The workflow is deterministic glue.** Form to spreadsheet to email needs no judgment, so paying for tokens to decide something that never changes is waste.

One more, stated plainly. Managed Upkeep on my own price list is $750 a month, and it is not a saving at any volume on this page. At 10,000 runs a month, tokens plus upkeep is $9,054 in year one against Zapier Professional at $3,468. Upkeep buys delegation and uptime. It does not buy a cheaper bill, and I will not pretend otherwise.

## Run the numbers on your own workload

Three inputs decide everything: runs per month, billable actions per run, and tokens per run. Drop your own numbers into this and the table above rebuilds itself.

```python
# Prices read 2026-12-14
# Zapier ladder: https://zapier.com/pricing
# Make per-1,000-credit rates: https://www.make.com/pricing
# Hetzner server and IPv4: https://www.hetzner.com/cloud/
# Anthropic token rates: https://www.anthropic.com/pricing

runs_per_month = 10000
actions_per_run = 4
input_tokens_per_run = 2000
output_tokens_per_run = 500
setup_fee = 1500  # Starter VPS tier, baileyburnsed.dev/services/ai-agent-setup/

ZAPIER_PRO_50K_ANNUAL = 289.00   # 50,000-task tier, annual billing
MAKE_CORE_PER_1K = 1.20          # annual billing
SERVER_EUR = 5.49 + 0.50         # Regular Performance plus IPv4 Primary IP

def tokens_per_year(runs, in_tok, out_tok, in_rate, out_rate):
    return 12 * runs * (in_tok / 1e6 * in_rate + out_tok / 1e6 * out_rate)

haiku = tokens_per_year(runs_per_month, input_tokens_per_run, output_tokens_per_run, 0.10, 0.50)
sonnet = tokens_per_year(runs_per_month, input_tokens_per_run, output_tokens_per_run, 2.00, 10.00)
zapier = 12 * ZAPIER_PRO_50K_ANNUAL
make_core = 12 * (runs_per_month * actions_per_run / 1000) * MAKE_CORE_PER_1K

print(f"Zapier Professional: ${zapier:,.0f}/yr")
print(f"Make Core (derived): ${make_core:,.0f}/yr")
print(f"Tokens Haiku 5.5:    ${haiku:,.0f}/yr")
print(f"Tokens Sonnet 5.5:   ${sonnet:,.0f}/yr")
print(f"Server:              {SERVER_EUR * 12:,.2f} EUR/yr")
gap = ZAPIER_PRO_50K_ANNUAL - haiku / 12
print(f"${setup_fee:,.0f} setup repays in {setup_fee / gap:.1f} months")
```

If the output surprises you, the surprise is almost never the server. It is either the action count on a per-task meter or the model you picked.

## The short version

Run the ledger on your own numbers before you buy anything. At high volume on a per-task meter, the annual bill grows until you own the infrastructure or cap the workload. At low volume, the cloud plan is fine and I will tell you that on the record.

I cut one production client's hosting and tooling bill from $1,220 a month to $6.99 a month by moving onto a private VPS. That cut was not a clever trick. It was the same arithmetic as this page, applied to a stack that had outgrown its pricing model.

If the numbers say a self-hosted agent wins, the [Production AI Agent Setup](/services/ai-agent-setup/) is $1,500 for the Starter VPS tier (3 business days, one live workflow, 30-day warranty) or $2,500 for the Production Stack (5 business days, up to three live workflows, backups and alerts). Both run async over Trello and Loom, with API spend caps set before go-live and a written handover.

If your real problem is a fragile app sitting under the automation, the [IronSource audit](/services/ironsource-audit/) starts at $750 with a 48 to 72 hour async turnaround and a P0/P1/P2 report. If the roadmap after that is ongoing product work, [Unlimited Dev](/services/unlimited-dev/) is $4,000 a month, async on Trello, month to month, and capped at 2 active clients total.

[Book a 15-minute intro call and get a fixed price for your workload. Everything after that is async.](https://calendly.com/baileyburnsed/15min)

Sources read December 14, 2026: [Zapier pricing](https://zapier.com/pricing), [Make pricing](https://www.make.com/pricing), [n8n pricing](https://n8n.io/pricing/), [Hetzner Cloud](https://www.hetzner.com/cloud/), [Hetzner server overview and Primary IP pricing](https://docs.hetzner.com/cloud/servers/overview/), [Anthropic pricing](https://www.anthropic.com/pricing).
