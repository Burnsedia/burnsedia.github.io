---
title: "We Scanned 6 AI-Built Apps Before Launch. Half Had a Real Security Bug."
description: "A static scan of 6 anonymized AI-built repos (131 files, 10,581 lines of code) found launch-blocking security bugs in 50% of them. Here are the three patterns and the exact fixes."
seoTitle: "AI-Built App Security: What We Found Scanning 6 Vibe-Coded Repos"
seoDescription: "We statically scanned 6 anonymized AI-built repos (131 files, 10,581 lines) for launch-blocking security bugs. 50% had at least one finding. Fixes inside."
pubDate: "2026-12-14"
heroImage: "/opensourcesoftware-preview.png"
tags: ["security", "vibe coding", "supabase", "ai agents", "code audit", "pre-launch"]
schema: "article"
faq:
  - question: "What is the most common security bug in AI-built apps?"
    answer: "In our 6-repo sample the most severe pattern was a Supabase table created with no Row Level Security at all. One repo out of six had it. Any client holding the public anon key could read and write every row in that table, across every customer. Broken access control is also the number one category in the OWASP Top 10 for 2025, so this is not a quirk of AI-written code."
  - question: "Is Supabase safe by default?"
    answer: "No. A table in an exposed schema without RLS is readable and writable by any role that has a grant on it, and Supabase's own docs say to enable RLS on every table in an exposed schema. On many projects a new table in public starts with privileges already granted to the anon and authenticated roles, so the table is open until you enable RLS and write a policy."
  - question: "What does USING (true) do in a Supabase RLS policy?"
    answer: "It makes the policy pass for every row. Enabling RLS with a policy that reads USING (true) WITH CHECK (true) looks secure because the dashboard shows RLS on, but it grants every row the role can already reach. Supabase's docs put it plainly: a policy that reads to anon using (true) grants every unauthenticated visitor read access to every row."
  - question: "Can I audit my own vibe-coded app before launch?"
    answer: "You can catch the three patterns in this post in about 15 minutes. List every table in the public schema and confirm RLS is on and the policy references auth.uid(). Grep your source for Access-Control-Allow-Origin. Then grep your client bundle for secret-looking strings. That covers a slice of the risk. It does not cover business logic, authorization logic in your own API routes, or dependencies."
  - question: "How much does a professional security audit of an MVP cost?"
    answer: "My IronSource Audit starts at $750 for a single repo, with a 48-hour async turnaround. That covers a line-by-line review, a P0/P1/P2 report with file and line numbers, and a Loom walkthrough. The $1,500 tier adds multi-repo, database, and infrastructure review. The $2,500 tier adds tested pull requests fixing every P0. Competitors in this space sell automated scans from $99 one-time."
  - question: "How long does an MVP security audit take?"
    answer: "My MVP tier is 48 hours from repo access to report, delivered async. The full-stack and infrastructure tier is 72 hours. The audit plus P0 fix sprint is 5 business days. Automated scanners take minutes, which is why they are cheap, and also why they miss the bugs that need a human reading the code."
---

**TL;DR:** I statically scanned 6 anonymized AI-built app repos (131 files, 10,581 lines of code) for launch-blocking security bugs. Three of the six had at least one real finding. The three patterns were a Supabase table with no Row Level Security (Critical), RLS switched on with a `USING (true)` policy (High), and a wildcard CORS header on an API handler (Medium). All three are fixable in under an hour. Six repos is a small sample, so read these as patterns, not as an industry rate.

Most pre-launch security checklists on this topic are opinions. Six of the pages ranking for it right now assert percentages with no method, no dataset, and no code. One claims you will "catch 80% of what gets vibe-coded apps hacked" without saying how anyone measured that.

This post is the opposite. It is what I actually found, with the scan ID, the method, the sample size, and the sanitized before and after code. You can check the method against your own repo.

## What I scanned and how

| | |
|---|---|
| Scan ID | `td-20261214-111232-a86c46` |
| Scanned at | 2026-12-14, 11:12 UTC |
| Profile | `vibe_mvp` |
| Repos scanned | 6 |
| Repos with at least one finding | 3 (50.0%) |
| Files analyzed | 131 |
| Lines of code analyzed | 10,581 |
| Stacks detected | React + Vite 5, Supabase 4, Next.js 1, Stripe 1 |

The method matters more than the headline, so here it is.

- **Static and read-only.** I read the source. I did not execute a single line of untrusted code, I did not run a live exploit, and I did not send traffic to any deployed environment.
- **Anonymized before saving.** Every repository name, GitHub owner, URL, and raw secret string was stripped before the report was written to disk. What is published below is the sanitized pattern, not a file path.
- **One responsible disclosure** was queued privately for a live service. That is the right place for it, not a blog post.

**Sample-size caveat, stated up front:** six repos, 131 files, 10,581 lines. That is a small sample. It is enough to show that these patterns exist in AI-built apps and to show the fix for each. It is not enough to claim any industry rate. If you see "50% of AI apps are insecure" quoted from this post, that quote is wrong.

For context on what was available: my CRM holds 1,970 scanned businesses, 130 of them qualified, but none of those are code repositories. This scan is the only code-level dataset I have. I am publishing it because nobody else in this search result publishes theirs.

## Finding 1 (Critical): a table created with no RLS at all

One of six repos had a table in the public schema with no Row Level Security enabled. Severity: Critical.

Before, sanitized:

```sql
CREATE TABLE public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id),
  name text NOT NULL
);
```

After, sanitized:

```sql
CREATE TABLE public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id),
  name text NOT NULL
);

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_manage_own_projects" ON public.projects
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
```

Why this is Critical and not High: the `user_id` column tells you the developer intended row-level ownership. The table simply does not enforce it. Supabase's own documentation is direct about the default: "A table in an exposed schema without RLS is readable and writable by any role with a grant on it. Enable RLS on every table in an exposed schema." On many projects, a new table in `public` starts with privileges already granted to the `anon` and `authenticated` roles.

The practical consequence is that the anon key, which ships in the client bundle by design and is not a secret, is enough to read every row in that table across every customer. No login required. No exploit chain. One `curl`.

This is the same category the [OWASP Top 10 for 2025](https://top10.owasp.org/2025/) ranks first as A01, Broken Access Control. It is not an obscure AI failure mode. It is the most common web app failure mode, showing up in a repo where the code was written fast.

## Finding 2 (High): RLS is on, but the policy says yes to everything

One of six repos had RLS enabled with a blanket policy. Severity: High.

Before, sanitized:

```sql
CREATE POLICY "allow_all" ON public.invoices
  FOR ALL USING (true) WITH CHECK (true);
```

After, sanitized:

```sql
CREATE POLICY "tenant_isolation" ON public.invoices
  FOR ALL USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
```

I would argue this one is more dangerous than Finding 1 in practice, because it survives a superficial check. The dashboard shows RLS enabled. A reviewer skimming the schema sees a policy and moves on. The table is still fully readable and writable by anyone with the anon key, because `USING (true)` makes the policy pass for every row.

Supabase's docs say it plainly: a policy that reads to `anon` using `(true)` grants every unauthenticated visitor read access to every row the role can already reach. Use it only for data that is meant to be public.

The `WITH CHECK (true)` half is the part people miss. `USING` controls which rows you can see. `WITH CHECK` controls which rows you can write. Both set to true means an anonymous visitor cannot just read your invoices. They can create and edit them.

There is a second trap in the same area, and it is worth knowing even though my scan did not hit it: Postgres views bypass RLS by default, because they are usually created by the `postgres` user as security definer. A view over a protected table hands out every row the policies were meant to withhold. If you build a reporting view on top of an RLS-protected table, that view needs the same attention as the table.

## Finding 3 (Medium): wildcard CORS on an API handler

One of six repos set a wildcard origin on a backend handler. Severity: Medium.

Before, sanitized:

```js
headers.set('Access-Control-Allow-Origin', '*');
```

After, sanitized:

```js
const allowed = process.env.APP_ORIGIN ?? 'https://app.example.com';
headers.set('Access-Control-Allow-Origin', allowed);
```

A wildcard origin tells the browser that any website on the internet may make requests to that endpoint and read the response. On a public, unauthenticated endpoint that is fine, and I would not flag it. The finding in this repo was that the handler was not public and unauthenticated.

Worth being honest about severity here. Wildcard CORS alone is not a credential leak. The browser will not send cookies with a wildcard origin unless credentials are also allowed, and the combination of `*` with `Access-Control-Allow-Credentials: true` is rejected by browsers. The risk is that the endpoint becomes reachable from any page a user happens to visit, and that only matters if the endpoint has something worth stealing or the auth model is token-in-URL or token-in-header-with-loose-checks. Medium is the right label. A vendor page calling this "Critical" would be overselling it.

## The findings table

| Finding | Severity | Repos affected | Share of 6 scanned | One-line fix |
|---|---|---|---|---|
| Table created with no RLS | Critical | 1 | 16.7% | `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` plus a policy on `auth.uid()` |
| RLS on with `USING (true)` | High | 1 | 16.7% | Replace `true` with `auth.uid() = owner_id` in both `USING` and `WITH CHECK` |
| Wildcard CORS on API handler | Medium | 1 | 16.7% | Read the allowed origin from config instead of `'*'` |

Three findings, three different repos, so 3 of 6 repos (50.0%) had at least one. Every finding was in a different repo, which is a coincidence of this sample and not a pattern. With six repos, "one repo each" is what you would expect from three independent coin flips.

## What a static scan cannot catch

I read the code. That catches missing policies, wrong headers, and hardcoded secrets. Here is what it does not catch, and why I still read repos line by line instead of trusting a scanner.

**Business logic.** If your refund endpoint lets a user refund more than they paid because the code computes `amount` from a client-supplied field, no scanner will ever find that. The code looks correct. The arithmetic is wrong.

**Authorization in your own routes.** RLS protects the database. It does not protect a Next.js API route that checks `if (user)` instead of `if (user.orgId === record.orgId)`. That is an ownership check, and ownership checks are logic, not syntax.

**Dependencies.** A static pass over your source says nothing about what is inside `node_modules`. That needs a lockfile audit, which is a different tool.

**Runtime and infrastructure.** Open storage buckets, exposed admin routes behind a path nobody guessed, leaked environment variables in a build log. None of that is in the repository.

Automated scanners are cheap and fast, and one vendor in this space sells them from $99 one-time. That is a fair price for what they do. The honest framing is the one that vendor's own page uses: the manual pass and the scanner catch different things. My value is the part that needs a human who has seen the failure before.

## The 15-minute self-check

Run these four on your own repo before you launch. This is not a security audit. It is the part you can do today.

1. **List every table in your exposed schemas.** In the Supabase SQL editor: `select tablename, rowsecurity from pg_tables where schemaname = 'public';` Any row with `rowsecurity = false` is open. Then read the policies: `select * from pg_policies where schemaname = 'public';` A policy whose `qual` is `true` is the same as no policy.
2. **Grep your source for the wildcard.** `grep -rn "Access-Control-Allow-Origin" --include=*.js --include=*.ts --include=*.py .` If the value is `'*'`, decide whether that endpoint is genuinely public.
3. **Grep your built client bundle for secret-shaped strings.** Build the app, then search `dist/` for `sk_live_`, `sk-`, `sb_secret_`, `ghp_`, and `AIza`. The anon key appearing here is normal and expected. A service-role key or a Stripe secret key appearing here means rotate it now, not later. Git history keeps the old one.
4. **Check the views.** `select viewname from pg_views where schemaname = 'public';` Any view sitting on top of an RLS-protected table needs the same treatment as the table, because views bypass RLS by default.

If steps 1 to 4 are clean, you have removed the three patterns in this post and probably a few more. If any of them are not clean, fix them before users arrive. If you cannot answer one of them, that is the spot an engineer should look at.

## One more number worth knowing

GitGuardian's [State of Secrets Sprawl 2026](https://www.gitguardian.com/state-of-secrets-sprawl-report-2026) counted 28,649,024 new secrets pushed to public GitHub commits in 2025, up 34% year over year. Two details from that report matter for anyone shipping an AI-built app.

Internal repositories are roughly six times more likely to hold secrets than public ones: 32.2% against 5.6%. A private repo is not a safe place for keys. And of the secrets GitGuardian found valid in 2022, 64% were still active and exploitable when rechecked four years later. The problem is not detection. It is remediation.

My scan did not find a hardcoded secret in these six repos. That is a result, not a guarantee. The odds are not in your favor over a longer run.

## What this costs to have done properly

Since you are reading this, you are probably deciding whether to pay someone. Here is the actual price list, not a range.

The [IronSource Audit](/services/ironsource-audit/) starts at $750 for one repo: line-by-line review, a P0/P1/P2 report with exact file and line numbers, and a 15-minute Loom walkthrough in plain English. 48-hour async turnaround, no call required to start. The $1,500 tier adds multi-repo, database, query, and infrastructure review. The $2,500 tier adds tested pull requests that fix every P0.

If you would rather not think about it again after the audit, the audit fee is 100% credited toward Month 1 of [Unlimited Dev Partner](/services/unlimited-dev/) if you start within 14 days. That is $4,000 per month, async on Trello, and I cap it at 2 active clients total.

Want the same scan run on your repo? [IronSource Audit starts at $750, 48-hour async turnaround, 100% credited toward Unlimited Dev if you start within 14 days.](/services/ironsource-audit/)

For context on how I think about the tooling side of this: [Hermes Agent vs OpenClaw vs n8n](/blog/hermes-vs-openclaw-vs-n8n-2026/) covers which self-hosted agent runtime is actually safe to put on a business network, because neither of the two agent runtimes is safe by default.

---

**Method note:** scan ID `td-20261214-111232-a86c46`, run 2026-12-14 against 6 anonymized repositories, 131 files, 10,581 lines of code. Static read-only analysis. Zero untrusted code executed. All repository names, owners, URLs, and secret strings stripped before the report was saved. Six repos is a small sample. Treat the patterns as real and the percentages as a description of this sample only.
