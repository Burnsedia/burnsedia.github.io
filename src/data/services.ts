export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface ServicePricingTier {
  name: string;
  price: string;
  cadence: string;
  badge?: string;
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
    eyebrow: '48-72 HR TURNAROUND • FLAT FEE',
    command: '> ironsource --scan --deep --turnaround=72h',
    description:
      'Line-by-line code quality, security, auth, and infrastructure review for AI-built or fragile apps before launch. Includes a Loom walkthrough and fix plan.',
    longDescription:
      'You shipped fast with AI tools, a contractor, or a weekend sprint, and real users or payments are about to hit the app. Before a leaked API key, broken auth rule, or silent database bug breaks your launch, I read the repo line by line and send you a concrete fix plan in 48 to 72 hours.',
    price: '$750 to $1,500',
    priceNote: 'Flat fee • Async delivery in 48-72 hours',
    ctaLabel: 'Request IronSource Audit',
    ctaType: 'intro',
    pricingTiers: [
      {
        name: 'MVP Audit',
        price: '$750',
        cadence: 'one-time flat fee',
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
        cadence: 'one-time flat fee',
        badge: 'Most Thorough',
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
          '48 to 72 hours from repo access and written brief. Everything is delivered async as a written report and Loom video.',
      },
      {
        question: 'Do you fix the bugs during the audit?',
        answer:
          'The audit gives you the full diagnosis and prioritized fix plan. If you want me to implement the fixes, 100% of the audit fee credits toward Month 1 of Unlimited Dev.',
      },
    ],
  },
  {
    id: 'ai-agent-setup',
    title: 'Production AI Agent Setup (Hermes & OpenClaw)',
    eyebrow: 'PRIVATE VPS • YOU OWN THE STACK',
    command: '> deploy --agent=hermes,openclaw --host=private-vps --spend-cap=strict',
    description:
      'Hardened 24/7 private AI agent setup running Hermes or OpenClaw on your own VPS, with Docker, isolated secrets, hard API spend caps, and live workflows.',
    longDescription:
      'Stop paying $500 to $1,200/month for fragile SaaS automation wrappers or running untrusted agents with root access on your laptop. I deploy a hardened 24/7 Hermes or OpenClaw stack on your own Linux VPS with Docker isolation, hard API spend caps, and monitoring.',
    price: 'From $1,500',
    priceNote: '3 clear tiers • Optional monthly upkeep',
    ctaLabel: 'Book AI Agent Setup',
    ctaType: 'intro',
    showAgentLogos: true,
    pricingTiers: [
      {
        name: 'Starter VPS Setup',
        price: '$1,500',
        cadence: 'one-time setup',
        summary: 'Get one hardened Hermes or OpenClaw agent running 24/7 on infrastructure you own.',
        includes: [
          'Hardened Linux VPS (Hetzner, Fly.io, or DigitalOcean) with Docker, TLS, and firewall',
          'Hermes Agent or OpenClaw runtime configured with isolated secrets',
          'Hard LLM/API spend caps and usage alerts before go-live',
          '1 live production workflow + written runbook and Loom handoff',
        ],
        ctaLabel: 'Start with Starter ($1,500)',
      },
      {
        name: 'Production Multi-Workflow',
        price: '$2,500',
        cadence: 'one-time setup',
        badge: 'Most Popular',
        featured: true,
        summary: 'Full private agent stack wired into your real team tools, monitoring, and automated workflows.',
        includes: [
          'Everything in Starter VPS Setup (Hermes, OpenClaw, or both)',
          'Up to 3 production workflows (GitHub, inbox triage, CRM, digests, or MCP tools)',
          'Automated backups, healthchecks, log rotation, and failure alerts',
          'Clean Docker Compose + CI repo handoff so you own every file',
        ],
        ctaLabel: 'Book Production Stack ($2,500)',
      },
      {
        name: 'Managed Upkeep',
        price: '$500 to $1,000',
        cadence: 'per month (optional)',
        summary: 'Optional ongoing maintenance if you want me to keep your agents updated and add new skills each month.',
        includes: [
          'Runtime security updates for Hermes and OpenClaw',
          'Prompt, skill, and workflow tuning as models change',
          'New workflow or MCP tool additions each month',
          'Cancel anytime with zero lock-in',
        ],
        ctaLabel: 'Add Managed Upkeep',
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
          'No. The $1,500 and $2,500 setup tiers include full handoff and documentation. Monthly upkeep is optional.',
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
];

export function getService(id: string): Service | undefined {
  return services.find((service) => service.id === id);
}

export function getServiceLocation(slug: string): ServiceLocation | undefined {
  return serviceLocations.find((location) => location.slug === slug);
}
