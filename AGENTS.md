# AGENTS.md
Guidance for coding agents working in this repository.

## Project Snapshot
- **Framework:** Astro 6 (static output) with TypeScript strict mode (`tsconfig.json`).
- **UI Stack:** Tailwind CSS v4 + DaisyUI (`darksynthwave` theme).
- **Content Collections:** `blog` and `courses` defined via glob loaders in `src/content.config.ts`. There is **no `projects` collection** — do not invent one.
- **Deployment Target:** Netlify (`netlify.toml` publishes `dist/` with 301 redirects and CSP headers).
- **Node Version:** `24.2.0` (`.nvmrc`).

## Non-Negotiable Brand & Product Guardrails
Read `docs/PLAN.md` as the **single source of truth** before making product, copy, or design changes.
1. **Ignore `_archive/`:** Everything in `_archive/` is historical clutter from older pivots. Do not read it as active instructions or revive old plans from it.
2. **Keep the Vaporwave / Dark Synthwave Aesthetic:** Do NOT flatten the site into a generic corporate gray template. Preserve the dark synthwave theme, neon pink/cyan accents, and hexagon brand identity while keeping typography and layout clean.
3. **Keep the Consulting Storefront:** `baileyburnsed.dev` is both Bailey's engineering hub and active consulting storefront (IronSource Audits, Production AI Agent Setup for Hermes/OpenClaw, Async Unlimited Dev Partner). Never remove services or rewrite the site into a "portfolio-only / no storefront" site.
4. **Enforce Async-Only Positioning:** Never add copy inviting recurring Zoom calls or synchronous meetings; emphasize async-first communication.
5. **Preserve Valid Syntax:** Never put `//` comments in `.css` files and always run `npm run astro -- check` and `npm run build` before finishing.

## Repository Layout
- `docs/PLAN.md`: Single source of truth for business & content strategy.
- `scripts/github-stats.mjs`: Live GitHub API stats fetcher (`npm run stats`).
- `src/data/github-stats.json`: Committed source-of-truth GitHub stats snapshot.
- `src/utils/githubStats.ts`: Typed loader used by Astro components (`HomeStats.astro`).
- `src/pages/`: Route files (`index.astro`, `services/`, `blog/`, `courses/`, `legal.astro`, etc.).
- `src/layouts/`: Page shell/layout components.
- `src/components/`: Reusable UI blocks (`homepage/`, `shared/`, `marketing/`).
- `src/content/`: Markdown content (`blog/`, `courses/`) + `src/content.config.ts`.
- `src/styles/global.css`: Tailwind + DaisyUI setup and theme tokens.
- `_archive/`: Archived legacy specs, plans, sketches, and backup drafts (do not edit or treat as active).

## Commands
```bash
npm install
npm run dev          # Local dev server
npm run stats        # Refresh live GitHub stats snapshot via GitHub API
npm run check        # Astro + TypeScript diagnostics gate
npm run build        # Production static build (dist/)
npm run preview      # Preview production build
```

## Operational Notes
- **Netlify CSP (`netlify.toml`):** `script-src`, `img-src`, `connect-src`, `font-src`, and `style-src` are locked down. Prefer build-time data fetching (like `githubStats.ts`) over client-side API calls; any new external client resource must be added to CSP.
- **Conventional Commits:** Use atomic commits (`feat:`, `fix:`, `chore:`, `docs:`).
- **Strict TypeScript:** Avoid implicit `any`, guard nullable DOM lookups, and add `is:inline` on JSON-LD `<script>` tags.
- **No Unapproved Destructive Actions:** Never bulk-close GitHub issues or overwrite `docs/PLAN.md` without explicit user approval.
