export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface ServicePricingTier {
  name: string;
  price: string;
  cadence: string;
  eyebrow?: string;
  badge?: string;
  badgeTone?: 'primary' | 'secondary';
  featured?: boolean;
  summary: string;
  includes: string[];
  ctaLabel: string;
}

export interface Service {
  id: string;
  title: string;
  eyebrow: string;
  command: string;
  description: string;
  longDescription: string;
  price: string;
  priceNote?: string;
  ctaLabel: string;
  ctaType: 'stripe' | 'intro';
  showAgentLogos?: boolean;
  pricingTiers?: ServicePricingTier[];
  enterpriseTier?: ServicePricingTier;
  workflowExamples?: { title: string; detail: string }[];
  processSteps?: { step: string; title: string; detail: string }[];
  featuresHeading: string;
  features: string[];
  deliverablesHeading: string;
  deliverables: string[];
  highlightTitle: string;
  highlightBody: string;
  faq: ServiceFaq[];
}

export interface ServiceLocation {
  slug: string;
  name: string;
  region: string;
  headline: string;
  intro: string;
  localContext: string;
}

export const services: Service[] = [
  {
    id: 'unlimited-dev',
    title: 'Unlimited Dev Partner',
    eyebrow: 'FLAGSHIP RETAINER • ASYNC-ONLY',
    command: '> ./work-with-me --mode=async --rate=4000/mo',
    description:
      'Flat-rate onshore engineering at $4,000/month. Working MVPs in days (built boomerbill in ~13 hours of coding), shipped async on Trello with no recurring status calls.',
    longDescription:
      'One flat monthly rate for an experienced onshore full-stack developer who ships fast. I built the initial boomerbill MVP in roughly one day of coding and full Django + Vue client MVPs in 7 days. You set priorities on a Trello board, get working deployments continuously, and own 100% of custom deliverable IP once paid.',
    price: '$4,000/month',
    priceNote: 'Pause or cancel anytime • No long-term contracts',
    ctaLabel: 'Buy Now',
    ctaType: 'stripe',
    featuresHeading: 'What you get',
    features: [
      'One active task or project at a time with clear scope',
      'Web apps (Django, Vue, Astro), mobile apps (Flutter), APIs, and AI tools',
      'Async workflow on Trello with written or Loom updates and no recurring status calls',
      'Direct access to the developer writing your code, with no account managers in between',
      'Clean, portable code with 100% custom IP ownership on payment',
      'No hidden fees: the price stays $4,000/month for web, API, or mobile work',
    ],
    deliverablesHeading: 'How it works',
    deliverables: [
      'Pay for 30 days of software development services',
      'Send a written brief or short Loom video to kick off',
      'Add and prioritize tasks on your Trello board',
      'Review working builds shipped continuously',
    ],
    highlightTitle: 'No catch. Ever.',
    highlightBody:
      'You pay $4,000/month and work directly with an experienced onshore full-stack developer. No agency markup, no hourly padding, and no meeting bloat.',
    faq: [
      {
        question: 'What is the Unlimited Dev Partner service?',
        answer:
          'Flat-rate full-stack development at $4,000/month. You get an experienced onshore developer for web apps, mobile apps, APIs, and AI features.',
      },
      {
        question: 'How does the async workflow run?',
        answer:
          'You queue and prioritize tasks on a shared Trello board and share context with written specs or short Loom videos. There are no recurring status meetings.',
      },
      {
        question: 'Does this include design?',
        answer:
          'Yes. I can design your app and website or build from your own designs. Either way it is $4,000/month with no hidden fees.',
      },
      {
        question: 'Who owns the code and third-party accounts?',
        answer:
          'You own 100% of custom deliverable IP upon full payment and own your cloud, app store, and API billing accounts directly (see /legal for full terms).',
      },
    ],
  },
  {
    id: 'ironsource-audit',
    title: 'IronSource Code Quality & Security Audit',
    eyebrow: '48-72 HR TURNAROUND • 3 FLAT TIERS',
    command: '> ironsource --scan --deep --turnaround=72h',
    description:
      'Line-by-line code quality, security, auth, and infrastructure review for AI-built or fragile apps before launch. Starts at $750 with a Loom walkthrough and fix plan.',
    longDescription:
      'You shipped fast with AI tools, a contractor, or a weekend sprint, and real users or payments are about to hit the app. Before a leaked API key, broken auth rule, or silent database bug breaks your launch, I read the repo line by line and deliver a concrete fix plan (or fix every P0 bug directly).',
    price: 'From $750',
    priceNote: '3 flat tiers • Async delivery in 48 hours to 5 days',
    ctaLabel: 'Request IronSource Audit',
    ctaType: 'intro',
    pricingTiers: [
      {
        name: 'MVP Security Audit',
        eyebrow: 'Tier 01 • Fast Check',
        price: '$750',
        cadence: 'one-time • 48 hr turnaround',
        summary: 'For single-repo apps, AI-generated MVPs, and early launches that need a fast security and architecture check.',
        includes: [
          'Full line-by-line review of 1 repository',
          'Auth, permissions, API keys, and billing spend-cap check',
          'P0 / P1 / P2 issue report with exact file and line numbers',
          '15-minute Loom walkthrough in plain English',
        ],
        ctaLabel: 'Book $750 Audit',
      },
      {
        name: 'Full-Stack + Infra Audit',
        price: '$1,500',
        cadence: 'one-time • 72 hr turnaround',
        badge: 'Most Popular',
        featured: true,
        summary: 'For production apps with separate frontend, backend, database, and cloud or Docker deployment configs.',
        includes: [
          'Multi-repo code, database, and query/index review',
          'Stripe webhook, session, and row-level security inspection',
          'Docker, CI/CD, backup, and cloud cost-reduction review',
          '20-minute Loom walkthrough + prioritized fix roadmap',
        ],
        ctaLabel: 'Book $1,500 Audit',
      },
      {
        name: 'Audit + P0 Fix Sprint',
        eyebrow: 'Tier 03 • Audit + Patches',
        price: '$2,500',
        cadence: 'one-time • 5 business days',
        summary: 'Complete audit plus tested pull requests fixing every P0 security, auth, and billing bug I uncover.',
        includes: [
          'Everything in the Full-Stack + Infra Audit',
          'Direct PRs patching all P0 security, auth, and webhook issues',
          'Regression test coverage added for every critical fix',
          'Final verification Loom + 100% credit toward Month 1 dev',
        ],
        ctaLabel: 'Book $2,500 Audit + Fixes',
      },
    ],
    processSteps: [
      {
        step: 'Step 01',
        title: 'Async Brief & Repo Access',
        detail: 'Grant read-only GitHub access (or PR access for Tier 3) and send a short note on your launch timeline and top worries.',
      },
      {
        step: 'Step 02',
        title: 'Line-by-Line Teardown',
        detail: 'I inspect auth paths, API keys, billing logic, database queries, and deployment configs directly in the code.',
      },
      {
        step: 'Step 03',
        title: 'Report, Loom & Fixes',
        detail: 'You get the prioritized P0/P1/P2 report, plain-English Loom walkthrough, and patched PRs on Tier 3.',
      },
    ],
    featuresHeading: 'What gets audited (line by line)',
    features: [
      'Auth and permissions: missing server checks, broken JWT or sessions, IDOR bugs, exposed admin routes, and database row-level security holes',
      'Secrets and billing risks: client-exposed API keys, unthrottled AI endpoints with no spend caps, and runaway cloud configs',
      'Data integrity: N+1 queries, missing indexes or migrations, unhandled Stripe webhook retries, and silent error swallowing',
      'Deployment and ownership: Docker and CI setup, backup recovery, security headers, and vendor lock-in',
    ],
    deliverablesHeading: 'What lands in your inbox',
    deliverables: [
      'Written P0 / P1 / P2 report with exact file and line references',
      '15 to 20 minute Loom walkthrough explaining every risk in plain English',
      'Prioritized fix plan your team (or I) can work through right away',
    ],
    highlightTitle: '100% Credit Toward Month 1',
    highlightBody:
      'Start the $4,000/mo Unlimited Dev Partner retainer within 14 days and 100% of your audit fee applies to Month 1.',
    faq: [
      {
        question: 'Who is the IronSource Audit for?',
        answer:
          'Founders and small teams launching an AI-generated MVP or inherited app who want an experienced developer to catch security, auth, and billing bugs before real users arrive.',
      },
      {
        question: 'How fast is the turnaround?',
        answer:
          '48 hours for the MVP Audit, 72 hours for Full-Stack + Infra, and 5 business days when you include the P0 Fix Sprint. Everything is delivered async.',
      },
      {
        question: 'Do you fix the bugs during the audit?',
        answer:
          'Tiers 1 and 2 deliver the full diagnosis and fix roadmap. Tier 3 ($2,500) includes tested PRs fixing every P0 issue directly, or you can credit any audit toward Month 1 of Unlimited Dev.',
      },
    ],
  },
  {
    id: 'ai-agent-setup',
    title: 'Production AI Agent Setup (Hermes & OpenClaw)',
    eyebrow: 'PRIVATE VPS • 4 FLAT TIERS • 30-DAY WARRANTY',
    command: '> deploy --agent=hermes,openclaw --host=private-vps --spend-cap=strict',
    description:
      'Hardened 24/7 private AI agent setup running Hermes or OpenClaw on your own VPS, from $1,500 one-time setups up to a $5,000/mo managed enterprise fleet.',
    longDescription:
      'Stop paying $500 to $1,200/month for fragile SaaS automation wrappers or running untrusted agents with root access on your laptop. I deploy a hardened 24/7 Hermes or OpenClaw stack on your own Linux VPS with Docker isolation, hard API spend caps, real workflows, and optional managed enterprise operations.',
    price: 'From $1,500',
    priceNote: '4 tiers • $1,500 setup to $5,000/mo managed enterprise',
    ctaLabel: 'Book AI Agent Setup',
    ctaType: 'intro',
    showAgentLogos: true,
    pricingTiers: [
      {
        name: 'Starter VPS',
        eyebrow: 'One-Time Setup',
        price: '$1,500',
        cadence: 'one-time • 3 business days',
        summary: 'One hardened Hermes or OpenClaw agent running 24/7 on infrastructure you own.',
        includes: [
          'Hardened Linux VPS (Hetzner, Fly.io, or DigitalOcean) with Docker, TLS, and firewall',
          'Hermes Agent or OpenClaw runtime configured with isolated secrets',
          'Hard LLM/API spend caps and usage alerts before go-live',
          '1 live production workflow + runbook, Loom handoff, and 30-day warranty',
        ],
        ctaLabel: 'Start with Starter ($1,500)',
      },
      {
        name: 'Production Stack',
        price: '$2,500',
        cadence: 'one-time • 5 business days',
        badge: 'Most Popular',
        badgeTone: 'primary',
        featured: true,
        summary: 'Full private agent stack wired into your real team tools, monitoring, and workflows.',
        includes: [
          'Everything in Starter VPS (Hermes, OpenClaw, or both)',
          'Up to 3 live workflows (inbox triage, GitHub/devlogs, CRM leads, or MCP tools)',
          'Automated backups, healthchecks, log rotation, and failure alerts',
          'Clean Docker Compose + CI repo handoff + 30-day bug and config warranty',
        ],
        ctaLabel: 'Book Production ($2,500)',
      },
      {
        name: 'Managed Upkeep',
        eyebrow: 'Optional Retainer',
        price: '$750',
        cadence: 'per month • cancel anytime',
        summary: 'Flat monthly maintenance to keep your agents updated and ship new skills every month.',
        includes: [
          'Runtime security updates for Hermes and OpenClaw',
          'Prompt, skill, and workflow tuning as models change',
          '1 new workflow or custom MCP tool integration every month',
          'Uptime and spend monitoring with zero lock-in',
        ],
        ctaLabel: 'Add Upkeep ($750/mo)',
      },
    ],
    enterpriseTier: {
      name: 'Managed Enterprise Fleet',
      price: '$5,000',
      cadence: 'per month • 2-3 client cap',
      badge: 'Enterprise',
      badgeTone: 'secondary',
      summary:
        'Hands-off 24/7 Hermes and OpenClaw agent operations for teams that want a dedicated fleet built, maintained, and expanded continuously async.',
      includes: [
        'Unlimited agent requests in a shared Trello backlog (1 active build or workflow at a time)',
        'Dedicated 24/7 Hermes and OpenClaw VPS fleet on private infrastructure you own',
        'Custom MCP servers, Composio app integrations, and multi-agent workflow pipelines',
        'Async-only fulfillment with a 48-hour business-day SLA and Loom walkthroughs',
        'Client-owned LLM and API accounts with hard spend caps set before launch',
        'Priority runtime updates, automated backups, uptime alerts, and pause/cancel anytime',
      ],
      ctaLabel: 'Apply for Managed Enterprise ($5,000/mo)',
    },
    workflowExamples: [
      {
        title: 'Morning Inbox & Slack Triage',
        detail: 'Classifies urgent client emails, drafts replies, and sends a clean daily digest before you open your laptop.',
      },
      {
        title: 'PR-to-Devlog & Release Notes',
        detail: 'Reads merged GitHub commits and drafts accurate release notes, blog devlogs, or social updates automatically.',
      },
      {
        title: 'Overnight Lead Qualification',
        detail: 'Enriches inbound leads, checks fit against your criteria, and drops structured summaries into your CRM or Trello.',
      },
    ],
    processSteps: [
      {
        step: 'Step 01',
        title: 'Pick Runtime & Workflows',
        detail: 'Choose Hermes Agent, OpenClaw, or both, plus the 1 to 3 workflows you want automated first.',
      },
      {
        step: 'Step 02',
        title: 'Hardened VPS Deployment',
        detail: 'I provision Docker containers, TLS, firewall rules, isolated secrets, and strict API spend limits on your own server.',
      },
      {
        step: 'Step 03',
        title: 'Live Handoff & 30-Day Warranty',
        detail: 'You get the live 24/7 stack, full Docker Compose repo, operations runbook, Loom walkthrough, and 30 days of config support.',
      },
    ],
    featuresHeading: 'Built like real production infrastructure',
    features: [
      'Hardened Private VPS: containerized Hermes or OpenClaw runtime on Hetzner, Fly.io, or DigitalOcean with reverse proxy, TLS, and firewall rules',
      'Spend protection: LLM and API accounts stay under your direct ownership with hard spend caps and usage alerts before go-live',
      'Real integrations: workflows wired to your actual tools (GitHub, inbox triage, CRM or lead extraction, scheduled digests, or custom MCP servers)',
      'Clean handoff: full Docker Compose repo, CI config, and written operations runbook so you own every byte',
    ],
    deliverablesHeading: 'What you get at handoff',
    deliverables: [
      'Live hardened VPS running Hermes or OpenClaw 24/7',
      'Tested production workflows with logging and healthchecks',
      'Written operations runbook and Loom walkthrough for your team',
    ],
    highlightTitle: 'Real Private-Cloud Savings: $1,220/mo to $6.99/mo',
    highlightBody:
      'I build local-first and private-cloud setups that cut recurring cloud bills while keeping your company data on servers you control.',
    faq: [
      {
        question: 'Do I own the server, code, and API accounts?',
        answer:
          'Yes. Everything runs on your own VPS and connects to API accounts you own, with hard spend caps set before launch.',
      },
      {
        question: 'Can you deploy Hermes or OpenClaw?',
        answer:
          'Yes. I deploy both Hermes Agent and OpenClaw runtimes, plus custom MCP tool integrations and scheduled workflows.',
      },
      {
        question: 'Do I have to pay an ongoing monthly fee?',
        answer:
          'No. The $1,500 and $2,500 setup tiers include full handoff and documentation. Ongoing help is optional: $750/mo for Managed Upkeep or $5,000/mo for a full Managed Enterprise Fleet.',
      },
    ],
  },
];

export const serviceLocations: ServiceLocation[] = [
  {
    slug: 'atlanta',
    name: 'Atlanta',
    region: 'Georgia',
    headline: 'Full-Stack Development in Atlanta, GA',
    intro:
      'Flat-rate, async full-stack development for Atlanta founders and small businesses that want direct engineering without agency overhead.',
    localContext:
      'From Midtown startups to Buckhead small businesses, I help Atlanta teams ship web apps, AI tools, and integrations with clear ownership.',
  },
  {
    slug: 'east-point',
    name: 'East Point',
    region: 'Georgia',
    headline: 'Full-Stack Development in East Point, GA',
    intro:
      'Flat-rate full-stack development for East Point founders and small businesses, minutes from Hartsfield-Jackson and Atlanta.',
    localContext:
      'I help East Point businesses and makers ship practical software without big-agency overhead.',
  },
  {
    slug: 'college-park',
    name: 'College Park',
    region: 'Georgia',
    headline: 'Full-Stack Development in College Park, GA',
    intro:
      'Flat-rate full-stack development for College Park founders and small businesses looking for direct, portable software.',
    localContext:
      'Close to the airport and a growing group of independent businesses, College Park teams work with me to ship web apps and AI tools at a flat monthly rate.',
  },
  {
    slug: 'hapeville',
    name: 'Hapeville',
    region: 'Georgia',
    headline: 'Full-Stack Development in Hapeville, GA',
    intro:
      'Flat-rate full-stack development for Hapeville founders and small businesses that want direct engineering without agency pricing.',
    localContext:
      'Hapeville local shops and small teams work with me to ship maintainable software at a predictable monthly cost.',
  },
  {
    slug: 'alpharetta',
    name: 'Alpharetta',
    region: 'Georgia',
    headline: 'Full-Stack Dev & Production AI Agents in Alpharetta, GA',
    intro:
      'Flat-rate, async full-stack engineering, IronSource code audits, and private Hermes/OpenClaw AI agent deployments for Alpharetta SaaS teams and growing businesses.',
    localContext:
      'Built for Alpharetta and North Fulton tech corridor founders who want senior onshore engineering and hardened self-hosted AI without agency overhead.',
  },
  {
    slug: 'marietta',
    name: 'Marietta',
    region: 'Georgia',
    headline: 'Full-Stack Dev & Private AI Agents in Marietta, GA',
    intro:
      'Flat-rate async web/mobile engineering and self-hosted 24/7 AI agent setups for Marietta small businesses, clinics, and service operators.',
    localContext:
      'From Marietta Square service firms to Cobb County operators, I deploy private AI workflows and custom software with client-owned infrastructure.',
  },
  {
    slug: 'roswell',
    name: 'Roswell',
    region: 'Georgia',
    headline: 'Full-Stack Dev & AI Automation in Roswell, GA',
    intro:
      'Onshore async software engineering, MVP security audits, and private VPS AI agents for Roswell founders and established local businesses.',
    localContext:
      'Roswell businesses and professional service teams work with me asynchronously on Trello to replace brittle SaaS wrappers with reliable owned systems.',
  },
  {
    slug: 'sandy-springs',
    name: 'Sandy Springs',
    region: 'Georgia',
    headline: 'Full-Stack Dev & AI Systems in Sandy Springs, GA',
    intro:
      'Production AI agent deployments, IronSource MVP security audits, and flat-rate async engineering for Sandy Springs companies and Perimeter teams.',
    localContext:
      'Serving Perimeter and Sandy Springs teams that need hardened backend APIs, cloud cost rescues, and 24/7 private AI workflows with strict spend caps.',
  },
  {
    slug: 'decatur',
    name: 'Decatur',
    region: 'Georgia',
    headline: 'Full-Stack Dev & AI Agents in Decatur, GA',
    intro:
      'Direct, async-first full-stack development and self-hosted AI automation for Decatur startups, agencies, and independent operators.',
    localContext:
      'From Downtown Decatur studios to DeKalb founders launching MVPs, I ship clean Django, Vue, Astro, and Flutter software with zero lock-in.',
  },
  {
    slug: 'midtown-atlanta',
    name: 'Midtown Atlanta',
    region: 'Georgia',
    headline: 'Full-Stack Dev, Audits & AI Agents in Midtown Atlanta, GA',
    intro:
      'Async senior engineering, 48-hour IronSource code audits, and hardened private AI agents for Midtown Atlanta startups and Tech Square founders.',
    localContext:
      'Built for Midtown and Tech Square teams shipping fast with AI tools that need production-grade auth, cloud cost control, and reliable backend architecture.',
  },
  {
    slug: 'buckhead',
    name: 'Buckhead',
    region: 'Georgia',
    headline: 'Private AI Agents & Software Engineering in Buckhead, Atlanta',
    intro:
      'Self-hosted 24/7 AI agents with zero third-party data training and flat-rate onshore development for Buckhead law firms, real estate teams, and advisory practices.',
    localContext:
      'Buckhead high-trust firms work with me to automate client intake, CRM follow-ups, and custom internal tools on private infrastructure they fully own.',
  },
  {
    slug: 'dunwoody',
    name: 'Dunwoody',
    region: 'Georgia',
    headline: 'Full-Stack Dev & AI Automation in Dunwoody, GA',
    intro:
      'Flat-rate async engineering, IronSource security audits, and self-hosted AI agents for Dunwoody B2B teams and Perimeter businesses.',
    localContext:
      'Helping Dunwoody operators cut cloud waste, harden web apps before launch, and deploy private Hermes/OpenClaw agents that run 24/7.',
  },
  {
    slug: 'peachtree-corners',
    name: 'Peachtree Corners',
    region: 'Georgia',
    headline: 'Full-Stack Dev & Production AI Systems in Peachtree Corners, GA',
    intro:
      'Onshore async full-stack engineering and hardened private AI agent stacks for Peachtree Corners and Technology Park Atlanta companies.',
    localContext:
      'Working with Gwinnett and Tech Park founders, agencies, and CPA/B2B firms to ship reliable software and self-hosted AI workflows at flat rates.',
  },
];

export function getService(id: string): Service | undefined {
  return services.find((service) => service.id === id);
}

export function getServiceLocation(slug: string): ServiceLocation | undefined {
  return serviceLocations.find((location) => location.slug === slug);
}
