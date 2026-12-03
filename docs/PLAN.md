# baileyburnsed.dev — Master Business & Content Marketing Plan

**Owner:** Bailey Burnsed (`baileyburnsed.dev` | GitHub: `@Burnsedia`)  
**Updated:** December 2026  
**Status:** Single Source of Truth (supersedes archived files in `_archive/`)

---

## 1. Core Positioning & Operating Guardrails

- **Identity:** Independent Senior Software & AI Systems Engineer (8+ years shipping software, PyATL co-organizer, open-source builder).
- **Aesthetic:** Dark synthwave / 1980s vaporwave tech-nerd look (`darksynthwave` theme, neon pink/cyan accents, hexagon brand mark). Keep the personality—polish the execution.
- **Operating Philosophy:** *"Local-first when possible, cloud when needed. No hype. No lock-in. Just shipped."*
- **Health & Sustainability Rule (Non-Negotiable):** **Async-Only by Default.** Written/Loom intake, Trello async queue, zero recurring status meetings. Every offer and landing page explicitly filters for async clients to protect health and focus.
- **Strategic Goal:** Generate lean, high-margin cash flow via productized engineering services to fund building and shipping Bailey's own apps, games, and SaaS products (`boomerbill`, `Dracula`, `BulkPost`, `32bit-Spacer`, `hermes-skills`).

---

## 2. Domain & Deployment Architecture

Keep operations simple now; segment later when product lines are ready to spin off or sell:

- **`baileyburnsed.dev` (Netlify — Primary Hub & Storefront):** Houses the unified `/services` consulting page, build logs/case studies, free *Django SaaS Foundations* course, and live GitHub stats. Keep on Netlify for `netlify.toml` 301 redirects and CSP headers.
- **Project Subdomains (`<app>.baileyburnsed.dev`):** Refactor existing repos one by one and deploy live demos on Netlify or GitHub Pages behind clean `CNAME` subdomains (e.g., `boomerbill.baileyburnsed.dev`). Each refactor doubles as a live portfolio piece and a before-and-after case study.
- **Reserved Domains (`burnsedia.dev`, `retrofoss.dev`):** Hold and redirect to `baileyburnsed.dev` for now; spin out later when segmenting business lines or creative/game projects.

---

## 3. Productized Offer Ladder (Async-First)

| Offer | Format & Price | Ideal Buyer | Core Deliverable |
| :--- | :--- | :--- | :--- |
| **1. IronSource Audit** *(Lead Wedge)* | **$750–$1,500** flat (48–72 hr turnaround) | Founders & SMBs with a vibe-coded or fragile app about to launch | Deep code quality & security audit (auth, leaked keys, DB/infra traps), Loom walkthrough, and prioritized fix roadmap—zero liability for messy code. |
| **2. Production AI Agent Setup** *(Hermes / OpenClaw)* | **$1,500–$2,500** setup *(+ optional $500–$1k/mo upkeep)* | Founders & small businesses wanting 24/7 private AI agents without cloud bloat | Hardened private VPS deployment (Docker + CI/CD), isolated permissions/secrets, API spend caps, monitoring, and 1–2 core workflows on infrastructure they own. |
| **3. Async Unlimited Dev & AI Partner** | **$3,000–$4,000/month** *(capped at 1–2 active slots)* | Growing teams wanting a senior engineer on tap without meetings or agency bloat | One active problem solved at a time via async Trello board; web apps, AI automation, private-cloud cost cuts, full IP ownership on payment, pause/cancel anytime. |

**Passive / Digital Side Lane:** Instant-download digital products (e.g., `hermes-skills` bundle) and own SaaS apps funded by service sprints.

---

## 4. Pure-Inbound Funnel & Conversion Rules

No cold outbound chasing. Capture existing high-intent buyers where they already look:

1. **Unified `/services` Page:** One clear destination for all **Work With Me** links—showing all 3 offers, explicit **Async-Only** policy, live slot availability, trimmed outcome-bolded client testimonials placed directly under offers, and an embedded booking/intake flow (3 qualifying questions: problem, timeline, budget/offer).
2. **Cross-Pollinated Profiles:** Consistent headline and link straight to `baileyburnsed.dev/services` across GitHub (`@Burnsedia`), LinkedIn, X (`@baileyburnsed`), and YouTube (`@baileyburnsed`).
3. **Verifiable Proof & Live Stats:** Real GitHub API stats (`npm run stats` → `src/data/github-stats.json`), clickable subdomain demos, and `Bottleneck → Architecture → Metric` case studies (starting with the 99% cloud-cost rescue and auditing/refactoring Bailey's own vibe-coded repos).
4. **Clean Legal & IP Terms (`/legal`):** Explicitly transfer custom client deliverable IP upon full payment while retaining pre-existing reusable templates.

---

## 5. Dual-CTA Content Marketing Engine (~2.5 hrs/week)

Every piece of content serves **two goals simultaneously**: growing Bailey's own apps and attracting inbound consulting clients.

### Content Pillars
- **40% Production Post-Mortems & Refactoring Teardowns:** Auditing and hardening own vibe-coded apps (`baileyburnsed.dev`, `boomerbill`, `BulkPost`) into production systems → feeds **IronSource**.
- **25% Self-Hosted AI & Pragmatic Trade-Offs:** Deploying Hermes/OpenClaw securely on private VPS, local-first vs. cloud bloat → feeds **AI Agent Setup**.
- **20% Before/After Metrics & Real Wins:** Cloud cost savings (`$1,220/mo → $6.99/mo`), latency/reliability wins.
- **15% Open-Source Tools & Utilities:** MCP servers (`sherlock-mcp`), templates, and `hermes-skills`.

### Repeatable Weekly Rhythm (Burnout-Proof)
- **Monday (15 min):** Capture 2–3 real bugs, refactors, or architecture decisions from actual builds.
- **Wednesday (45 min):** Publish 1 LinkedIn post (*Problem → Architecture → Metric*) and 1–2 concise X posts (real screenshot, diagram, or contrarian rule—no spammy auto-tweets).
- **Friday (60 min):** Write 300–400 words toward the **1 monthly deep-dive anchor blog post** (+ optional 10-min screen-recorded YouTube walkthrough).
- **Quarterly (15 min):** Post one concise shipping + availability update for passive referrals.

### Standard Dual CTA at the End of Every Post
1. **Product CTA:** *"Try the live demo / join the waitlist at `<app>.baileyburnsed.dev`."*
2. **Consulting CTA:** *"Need an async senior engineer to audit a vibe-coded app (IronSource) or deploy Hermes/OpenClaw to production? See availability → `baileyburnsed.dev/services`."*
