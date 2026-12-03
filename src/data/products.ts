export interface Product {
  slug: string;
  name: string;
  tagline: string;
  status: 'Private Beta' | 'Building in Private' | 'Open Source • Live' | 'Open Source';
  visibility: 'private' | 'public';
  category: string;
  applicationCategory: string;
  stack: string[];
  summary: string;
  problem: string;
  highlights: string[];
  repoName?: string;
  githubUrl?: string;
  domain?: string;
  domainLive?: boolean;
  stars?: number;
  devlogSlug?: string;
  waitlistEnabled: boolean;
  featured?: boolean;
}

export const products: Product[] = [
  {
    slug: 'bulkpost',
    name: 'BulkPost',
    tagline: 'Self-hosted AI agent that plans, writes, posts, and learns across social platforms.',
    status: 'Private Beta',
    visibility: 'private',
    category: 'AI Automation',
    applicationCategory: 'BusinessApplication',
    stack: ['Astro', 'Django', 'Python', 'AI Agents', 'Docker'],
    summary:
      'BulkPost is an agentic social publishing system designed to run on your own infrastructure. Instead of renting an expensive scheduling SaaS with rigid queues, you own the posting pipeline, prompts, and data.',
    problem:
      'Most social schedulers charge steep monthly fees for basic queues and lock your content strategy inside someone else\'s app. BulkPost treats publishing as a self-hosted agent workflow you can inspect and customize.',
    highlights: [
      'Plans, drafts, and schedules multi-platform posts from real repo updates and notes',
      'Django API backend hosting the agent core and scheduling rules',
      'Built to be self-hosted on a cheap VPS with Docker before any SaaS tier',
      'Full ownership of content history, prompts, and analytics',
    ],
    devlogSlug: 'bulkpost-devlog-2026-08-30',
    domain: 'bulkpost.dev',
    domainLive: true,
    waitlistEnabled: true,
    featured: true,
  },
  {
    slug: 'devleads',
    name: 'DevLeads',
    tagline: 'Automated lead discovery and qualification built for independent developers and webmasters.',
    status: 'Building in Private',
    visibility: 'private',
    category: 'Developer Tools',
    applicationCategory: 'BusinessApplication',
    stack: ['Python', 'Automation', 'Data Pipelines'],
    summary:
      'DevLeads finds and filters practical engineering leads for indie developers, consultants, and webmasters so you spend less time cold-searching and more time shipping client work.',
    problem:
      'Solo developers hate spending half their week hunting through noisy directories and generic B2B databases. DevLeads focuses on real technical signals that show a business actually needs engineering help.',
    highlights: [
      'Scans for concrete technical signals instead of generic contact lists',
      'Filters and scores prospects for independent developer and webmaster services',
      'Built in Python for fast, repeatable batch runs on your own schedule',
      'Exports clean, structured leads ready for direct outreach',
    ],
    domain: 'devleads.info',
    domainLive: true,
    waitlistEnabled: true,
  },
  {
    slug: 'virtue-tracker',
    name: 'Virtue Tracker',
    tagline: 'Low-friction productivity PWA built specifically for autistic and ADHD programmers.',
    status: 'Building in Private',
    visibility: 'private',
    category: 'Productivity',
    applicationCategory: 'ProductivityApplication',
    stack: ['Vue.js', 'PWA', 'Local-First', 'TypeScript'],
    summary:
      'Virtue Tracker is a calm, local-first task and focus app built around the Eisenhower Matrix and real developer workflows. No gamified noise, no bloated workspace hierarchy.',
    problem:
      'Standard project managers overload neurodivergent developers with notifications, nested menus, and busywork. Virtue Tracker keeps only what helps you decide what to build next and finish it.',
    highlights: [
      'Eisenhower Matrix prioritization designed for quick daily focus',
      'Local-first Progressive Web App that works fast offline and on mobile',
      'Minimal, low-stimulation interface built by an autistic developer',
      'Zero account wall required to start tracking work',
    ],
    waitlistEnabled: true,
  },
  {
    slug: 'boomerbill',
    name: 'boomerbill',
    tagline: 'Local-first unpaid labor tracker built in ~13 hours of coding with live hosted users.',
    status: 'Open Source • Live',
    visibility: 'public',
    category: 'Web App',
    applicationCategory: 'UtilitiesApplication',
    stack: ['TypeScript', 'Vue.js', 'Pinia', 'Django', 'Fly.io'],
    summary:
      'boomerbill tracks unpaid family tech-support and labor hours with timers, hourly rate calculations, analytics dashboards, and optional account sync. Built in public as a real-world proof of fast local-first engineering.',
    problem:
      'Family tech support and unbilled favors add up fast when nobody tracks the hours. boomerbill turns those sessions into clear totals, averages, and shareable receipts in seconds.',
    highlights: [
      'Initial working Vue + Pinia MVP built and tested in roughly one day (~13 hours) of coding',
      'Local-first persistence with optional Django auth and cloud sync on Fly.io',
      'Dashboard filters, category breakdowns, and Vitest + Playwright test coverage',
      '100% open source on GitHub with real hosted users',
    ],
    repoName: 'boomerbill',
    githubUrl: 'https://github.com/Burnsedia/boomerbill',
    domain: 'boomerbill.dev',
    domainLive: true,
    stars: 2,
    devlogSlug: 'boomerbill-devlog-2026-08-30',
    waitlistEnabled: false,
  },
  {
    slug: 'nerdtime',
    name: 'NerdTime',
    tagline: 'Open-source Rust CLI time tracker built for developers who live in the terminal.',
    status: 'Open Source',
    visibility: 'public',
    category: 'CLI Tool',
    applicationCategory: 'DeveloperApplication',
    stack: ['Rust', 'CLI', 'Local-First'],
    summary:
      'NerdTime is a fast, distraction-free terminal time tracker written in Rust. Log sessions, track client or project hours, and keep your data local without touching a bloated browser dashboard.',
    problem:
      'Switching out of Neovim or your terminal into a slow web app just to start a timer breaks flow state. NerdTime keeps time tracking right where you already work.',
    highlights: [
      'Native Rust CLI binary with instant startup and tiny footprint',
      'Local-first tracking with zero SaaS subscription or cloud account required',
      'Built for terminal-first workflows alongside Neovim and tmux',
      'Dedicated site coming soon at nerdtime.dev',
    ],
    repoName: 'nerdtime',
    githubUrl: 'https://github.com/Burnsedia/nerdtime',
    domain: 'nerdtime.dev',
    domainLive: false,
    waitlistEnabled: false,
  },
  {
    slug: 'django-agent',
    name: 'Django-Agent',
    tagline: 'Open-source Django AI Agent Suite built for indie hackers shipping SaaS fast.',
    status: 'Open Source',
    visibility: 'public',
    category: 'AI Agent Suite',
    applicationCategory: 'DeveloperApplication',
    stack: ['Django', 'Python', 'Shell', 'AI Agents'],
    summary:
      'Django-Agent packages reusable AI agent definitions, prompts, and automation scripts tailored specifically to Django SaaS codebases.',
    problem:
      'Generic coding prompts constantly fight Django conventions, migrations, and DRF patterns. Django-Agent gives indie builders ready-to-use agent workflows aligned with real Django architecture.',
    highlights: [
      'Purpose-built agent workflows for Django models, APIs, and SaaS scaffolding',
      'Plain text and shell tooling with zero proprietary SaaS wrapper',
      'Pairs cleanly with Docker, Fly.io, and VPS-first Django deployments',
      'Open source on GitHub (5 stars)',
    ],
    repoName: 'Django-Agent',
    githubUrl: 'https://github.com/Burnsedia/Django-Agent',
    stars: 5,
    waitlistEnabled: false,
  },
  {
    slug: 'sherlock-mcp',
    name: 'sherlock-mcp',
    tagline: 'FastMCP server for ethical OSINT username lookups across 400+ platforms.',
    status: 'Open Source',
    visibility: 'public',
    category: 'MCP Server',
    applicationCategory: 'DeveloperApplication',
    stack: ['Python', 'FastMCP', 'MCP', 'OSINT'],
    summary:
      'sherlock-mcp wraps Sherlock into a clean Model Context Protocol server so investigators, journalists, and AI assistants can run verifiable username checks across 400+ platforms.',
    problem:
      'Connecting OSINT CLI tools into modern AI assistants usually requires fragile glue scripts. sherlock-mcp exposes transparent, structured MCP tools out of the box.',
    highlights: [
      'Checks username presence across 400+ social and web platforms',
      'Built on FastMCP for direct integration with Claude, Codex, and custom agents',
      'Transparent, verifiable tool outputs designed for ethical OSINT research',
      'Open source on GitHub (8 stars)',
    ],
    repoName: 'sherlock-mcp',
    githubUrl: 'https://github.com/Burnsedia/sherlock-mcp',
    stars: 8,
    waitlistEnabled: false,
  },
];

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getProductByRepoName(repoName: string): Product | undefined {
  const lower = repoName.toLowerCase();
  return products.find((p) => p.repoName?.toLowerCase() === lower);
}
