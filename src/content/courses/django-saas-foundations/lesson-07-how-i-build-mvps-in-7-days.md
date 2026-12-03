---
title: "How I Built an MVP in 7 Days: My Rapid-Dev Process"
description: "How I took a startup from a rough idea to a working prototype in one week using Django, Vue, and Fly.io, broken down day by day."
seoTitle: "How to Build a SaaS MVP in 7 Days (Django + Vue)"
seoDescription: "A 7-day MVP workflow using Django, Vue 3, PostgreSQL, and Fly.io: narrow the scope, reuse a starter template, and ship a working prototype on a $5/month server bill."
pubDate: "Oct 23 2025"
lesson: 7
heroImage: "/CyberPunkLogo2.jpg"
tags: ["mvp", "django", "vue", "fly.io", "rapid-prototyping"]
faq:
  - question: "How is it possible to build a working SaaS MVP in 7 days?"
    answer: "Cut scope to one core user workflow, start from a reusable Django and Vue starter repo, and deploy to Fly.io on day one so the whole week goes toward product logic."
  - question: "What tech stack works best for a 7-day MVP?"
    answer: "Django paired with Vue 3, PostgreSQL, and Docker deploys on Fly.io gives you auth, an ORM, an admin panel, and repeatable hosting without weeks of setup."
---

A startup founder reached out with a clear problem and a short deadline: "I need a prototype for my investors next week."

There were no specs and no wireframes, only a rough idea. Most agencies would spend a month scoping a project like that before writing a line of code. I built and shipped the working MVP in 7 days with a Django backend, a Vue frontend, and a live Fly.io deployment running on a $5/month server bill.

Moving that fast comes down to cutting decisions that do not help test the product and reusing everything you built in the earlier lessons of this course.

## Five habits that make a 7-day build possible

### 1. Stick to one proven stack

Once you have shipped a handful of web apps, switching frameworks on every new project only slows you down. I reach for the same stack on almost every MVP:

- Django for the backend, ORM, and built-in admin panel
- Vue 3 with Vite for the interactive frontend
- PostgreSQL for relational data
- Fly.io for Docker-based hosting

Because I already know where these tools break, I can spend the whole week on product features.

### 2. Cut scope to one testable workflow

An MVP is a working test of one core idea. Every feature in version one has to either prove value to a user or collect data that tells you what to build next. Anything outside that core loop goes on a backlog for version two.

I tell clients on day one that we are building for real user feedback. If a feature can wait until after investors or early users click through the app, it stays out of the first build.

### 3. Automate setup and deploys

Time spent configuring servers or hand-loading test records is time taken away from the product. My starter template automates four things out of the box:

- Docker configuration for local development and production builds
- GitHub Actions deployment pipelines (covered in [Lesson 5](/courses/django-saas-foundations/lesson-05-django-ci-cd-pipeline-with-github-actions/))
- Environment variable templates
- Seed scripts for realistic dummy data

With those pieces already wired up, deploying from a laptop to a live URL takes a single `fly deploy` or a push to `main`.

### 4. Design for clarity first

Early users need a layout they can understand right away so they can finish the main task without getting stuck. I use simple page structures, Tailwind CSS, daisyUI components, and clean typography to get to a presentable interface quickly.

Real usage shows you which screens need design polish far better than spending a week iterating on static mockups before anyone tries the product.

### 5. Collect feedback as soon as the link is live

Once the prototype is running on a public URL, watch real people use it. Pay attention to where they hesitate, which steps take too many clicks, and what they ignore. Those observations decide what changes in the next iteration.

## The 7-day build schedule

### Day 1: Scope and starter setup

- Run a short kickoff call to lock down the single core user flow and cut nice-to-have features.
- Clone the Django and Vue starter template.
- Configure Docker and `fly.toml`, then run an initial `fly launch` and `fly deploy` (using the workflow from [Lesson 1](/courses/django-saas-foundations/lesson-01-getting-started-with-django-on-flyio/)).

Goal: a live skeleton app and working deployment pipeline by the end of day one.

### Day 2: Database and models

- Connect PostgreSQL locally and on Fly.io.
- Define Django models for the core objects (users, posts, events, or whatever records anchor the workflow) and run `python manage.py makemigrations` and `python manage.py migrate`.
- Register the models in Django Admin so you can inspect and edit records during development.

Goal: a stable schema that supports the main workflow.

### Day 3: API endpoints

- Build REST endpoints with Django REST Framework (see [Lesson 2](/courses/django-saas-foundations/lesson-02-building-a-rest-api-with-django-and-drf/)).
- Wire up JWT authentication with Djoser and SimpleJWT if the MVP requires user accounts (see [Lesson 3](/courses/django-saas-foundations/lesson-03-adding-authentication-with-djoser-and-simplejwt/)).
- Test every endpoint and error case with `curl` or Postman.

Goal: a working API serving and saving real data.

### Day 4: Frontend wiring

- Scaffold the Vue 3 views and components in Vite.
- Connect the frontend to the Django API via `VITE_API_URL` (see [Lesson 4](/courses/django-saas-foundations/lesson-04-connecting-django-and-vuejs/)).
- Add Vue Router and lightweight state management.

Goal: users can sign in and complete the main workflow against the real backend.

### Day 5: UI and styling

- Style the screens with Tailwind CSS and daisyUI.
- Check responsive layouts on desktop and mobile viewports.
- Clean up forms, loading states, and validation messages.

Goal: an interface clean enough to demo with confidence.

### Day 6: Staging, QA, and analytics

- Deploy the complete build to Fly.io and verify environment variables and migrations.
- Walk through every flow on staging and production to catch broken states or permission bugs.
- Add basic analytics and ship fixes for anything that breaks under realistic data.

Goal: a stable demo URL ready to share with investors.

### Day 7: Feedback and final fixes

- Run a live test session with the client.
- Write down every confusing label, slow screen, and UX snag.
- Ship targeted fixes before demo day.

Goal: a working MVP that holds up in a live demo.

## Why speed matters at the prototype stage

Most early-stage products stall because teams spend months building features before a single user touches the software. Starting from a Django and Vue template with automated deploys gets a focused version one in front of real users within a week. Once people are clicking through the app, you know what is worth building next.

## Want to build an MVP fast?

If you have an idea you want tested this month, you can [schedule a 15-minute Zoom call](https://calendly.com/baileyburnsed/15min) or look at my [30-day development plan](/services/unlimited-dev/).
