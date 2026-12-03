---
version: 1.0
name: Burnsedia (darksynthwave)
framework: Tailwind CSS 4 + daisyUI 5
theme: darksynthwave
description: Dark synthwave / 1980s vaporwave terminal aesthetic for baileyburnsed.dev — async-only senior engineering consulting hub and open-source product portfolio.
colors:
  base-100: "oklch(0% 0 0)"
  base-200: "oklch(14% 0.004 49.25)"
  base-300: "oklch(21% 0.006 56.043)"
  base-content: "oklch(100% 0 0)"
  primary: "oklch(71% 0.202 349.761)"
  primary-content: "oklch(28% 0.109 3.907)"
  secondary: "oklch(82% 0.111 230.318)"
  secondary-content: "oklch(29% 0.066 243.157)"
  accent: "oklch(75% 0.183 55.934)"
  accent-content: "oklch(26% 0.079 36.259)"
  neutral: "oklch(45% 0.24 277.023)"
  neutral-content: "oklch(87% 0.065 274.039)"
  info: "oklch(74% 0.16 232.661)"
  info-content: "oklch(29% 0.066 243.157)"
  success: "oklch(77% 0.152 181.912)"
  success-content: "oklch(27% 0.046 192.524)"
  warning: "oklch(90% 0.182 98.111)"
  warning-content: "oklch(42% 0.095 57.708)"
  error: "oklch(73.7% 0.121 32.639)"
  error-content: "oklch(23.501% 0.096 290.329)"
radius:
  radius-selector: "1rem"
  radius-field: "0.5rem"
  radius-box: "0.5rem"
themeFlags:
  border: "1px"
  depth: 0
  noise: 0
---

## Overview

`baileyburnsed.dev` is the unified hub and consulting storefront for **Bailey Burnsed (`@Burnsedia`)**, an independent senior software & AI systems engineer. Its visual identity is **dark synthwave / 1980s vaporwave terminal**: pure black canvas (`base-100`), elevated charcoal terminal panels (`base-200` / `base-300`), electric pink (`primary`), neon cyan (`secondary`), amber (`accent`), and deep purple (`neutral`).

Strategy and funnel priorities live in [`docs/PLAN.md`](./docs/PLAN.md): async-only productized consulting (**IronSource Audit**, **Production AI Agent Setup**, **Async Unlimited Dev Partner**) funding Bailey's own apps, games, and open-source tools.

---

## DaisyUI 5 Theme Configuration (`src/styles/global.css`)

- Load Tailwind CSS 4 with `@import "tailwindcss";` — do **not** add legacy Tailwind v3 `@tailwind` directives.
- Disable unused built-in themes with `@plugin "daisyui" { themes: false; }` before defining `@plugin "daisyui/theme" { name: "darksynthwave"; default: true; prefersdark: true; color-scheme: "dark"; ... }`.
- `--depth` and `--noise` in DaisyUI 5 accept **only `0` or `1`** (never arbitrary numbers like `30`).
- DaisyUI 5 has **no `.noise` utility class** — never add dead `.noise`, `.shadow-pink`, or `.shadow-glow` classes.

---

## Semantic Colors & Surface Layering

Always use DaisyUI semantic utilities instead of hardcoded Tailwind colors (`text-white`, `bg-black`) or `dark:` prefixes:

- **`bg-base-100` (`oklch(0% 0 0)`):** Pure black page canvas (applied automatically by DaisyUI's `rootcolor` module — no need to repeat `bg-base-100 text-white` on `<body>`).
- **`bg-base-200` (`oklch(14% 0.004 49.25)`):** Default card and panel surface. Never use `bg-base-100/5` on a `base-100` canvas (5% black on black is invisible).
- **`bg-base-300` (`oklch(21% 0.006 56.043)`):** Elevated or hovered interactive panels (`hover:bg-base-300`).
- **`text-base-content` / `text-base-content/80`:** Pure white headings and high-legibility 80% prose copy.
- **`primary` (Electric Pink):** High-emphasis CTAs, active navigation state, subtle header underline (`border-b border-primary/20`), and verifiable stat highlights.
- **`secondary` (Cyan):** Supporting interactive accents, inline code highlights, and secondary actions.
- **`accent` (Amber):** Accent highlights and contrast CTAs. (DaisyUI 5 names this token `accent`, not `tertiary`.)
- **`neutral` (Purple):** Badges, category tags, and low-emphasis pills.
- **`info` / `success` / `warning` / `error`:** Semantic status feedback only (badges, form validation, alerts).

---

## Typography

- **Default stack:** System sans-serif (`ui-sans-serif, system-ui`) for zero web-font latency unless custom brand fonts are explicitly approved.
- **Monospace (`font-mono`):** Code blocks (`synthwave-84` Shiki theme), terminal widgets, prices, and numeric stats (`tabular-nums`).

---

## Shapes, Radius Tokens & Brand Mark

- Control component corner radii natively through DaisyUI 5 theme tokens (`--radius-box`, `--radius-field`, `--radius-selector`) using valid DaisyUI scale values (`0rem`, `0.25rem`, `0.5rem`, `1rem`, `2rem`) and `rounded-box` / `rounded-field` / `rounded-selector` utilities — **never** slap `!important` radius overrides onto `.btn`, `.card`, or `.badge`.
- **Hexagon Brand Mark (`mask mask-hexagon`):** Reserved **exclusively** for the brand logo mark (`HeroLogo`) using DaisyUI's SVG clip `mask` utility. Do **not** apply `mask-hexagon` to rectangular blog, course, or case-study photos (it clips focal points).

---

## Component Rules

- **Header:** Fixed glass top bar with subtle `border-b border-primary/20`, `aria-current="page"` active states, and skip-to-main-content link in `BaseLayout.astro`.
- **Cards & Panels:** `bg-base-200 border border-base-content/10` (interactive cards: `hover:bg-base-300 hover:border-primary transition-colors`).
- **Blog & Course Prose (`.blog-content`):** Max width `max-w-3xl`, `text-base-content/80` body text, `h2` dividers with `border-t border-primary/20`, syntax-highlighted `synthwave-84` code blocks, and standard rounded rectangular hero images.
- **Verification:** Run `ASTRO_TELEMETRY_DISABLED=1 HOME=/tmp npm run check && npm run build` and verify 0 errors, 0 warnings, 0 hints before merging.
