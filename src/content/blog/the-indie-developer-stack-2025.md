---
title: "The Indie Developer Stack 2025: Django, Vue, Astro, and Flutter"
description: "How I combine Django, Vue.js, Astro, and Flutter to build and ship full-stack web and mobile apps quickly as a solo developer."
pubDate: "Nov 1 2025"
heroImage: "/CyberPunkLogo2.jpg"
tags: ["django", "vue", "astro", "flutter", "indie dev"]
---

## The stack that let me go solo

When I left traditional software jobs and started freelancing full time, I needed a toolset that could cover almost any client project without forcing me to relearn a new ecosystem every month. It had to:

- Build APIs quickly
- Power interactive web apps
- Ship mobile apps from one codebase
- Deploy cheaply and scale when traffic grows

After years of trial and error, I settled on Django, Vue, Astro, and Flutter. That combination runs everything from early MVPs to production SaaS apps while keeping my maintenance load manageable.

## Why these four tools work well together

### 1. Django for the backend

Django is my go-to backend framework. With Django REST Framework, I can put together authenticated APIs quickly, rely on battle-tested security defaults, and lean on an ORM that handles migrations and complex queries without fighting me. When a client needs something dependable on a tight schedule, Django gets it done.

### 2. Vue.js for interactive apps

Vue hits a practical middle ground between power and simplicity. It has less boilerplate than React while handling complex dashboards and state cleanly. With the Composition API, I can organize modular frontend code that connects cleanly to any REST API.

### 3. Astro for content and marketing sites

Astro handles landing pages, blogs, and marketing sites. Because it ships static HTML first and only loads JavaScript where you explicitly need it, sites stay lightweight and routinely score 100 on Lighthouse. It also lets me drop in Vue or React components whenever a page needs interactivity.

### 4. Flutter for cross-platform mobile

When a project needs mobile apps, I reach for Flutter. One codebase targets Android, iOS, desktop, and web, and Dart's hot reload makes UI iteration fast.

### 5. Open source from top to bottom

Every tool in this stack is open source, mature, and free to run. You get production-ready defaults without paying recurring framework or platform licensing fees.

## How I use this stack on client projects

### Step 1: Build the marketing site in Astro

I usually start with the public site in Astro so the client has a fast landing page, clear messaging, and working lead capture right away.

### Step 2: Stand up the Django API

Next, I build the core Django REST API for authentication, data models, and business logic. Djoser or DRF SimpleJWT handles token auth cleanly without reinventing login flows.

### Step 3: Wire up a Vue frontend

For dashboards, admin tools, and logged-in web apps, I build a Vue frontend talking directly to the Django API. Separating the static marketing site from the interactive app keeps both fast and easy to maintain.

### Step 4: Deploy on Fly.io or Netlify

Small static sites go on Netlify, while Django backends and background workers go on Fly.io. Both stay inexpensive early on and work cleanly with automated CI/CD pipelines.

### Step 5: Add mobile with Flutter

Once the web app and API stabilize, I build the Flutter mobile app against the exact same Django endpoints. Every platform stays in sync without maintaining duplicate backend logic.

## Lean tools beat bloated setups

Picking a small, dependable stack cuts wasted time on configuration and glue code. You do not need a 10-person engineering team to ship reliable production software when your tools fit together cleanly and stay out of your way.

Want to build your SaaS or mobile app on a stack like this? You can [schedule a 15-minute Zoom call](https://calendly.com/baileyburnsed/15min) or check out my [Unlimited Dev Partner service](/services/unlimited-dev/).
