---
title: "The Daily Tech Brief: Dec 17, 2026"
description: "CVE-2026-145930 'Dirty Wrap' lets any unprivileged Linux user reach root on every distro tested. PgBouncer shipped 10 CVE fixes including an md5 login backdoor. PHP drops a critical release today at 14:00 UTC. Redis confirmed a GitHub-token breach. Allstate says AI-driven attacks have been near-continuous for weeks."
seoTitle: "Daily Tech Brief Dec 17: Dirty Wrap Kernel Root, Patch Day"
seoDescription: "A 7-year-old Linux kernel bug lets any user reach root. PgBouncer fixes 10 CVEs, PHP ships a critical release today, Redis confirms a breach."
pubDate: "2026-12-17"
heroImage: "/opensourcesoftware-preview.png"
tags: ["daily brief", "tech news", "dirty wrap", "cve-2026-145930", "linux kernel", "ktls", "pgbouncer", "php security release", "redis breach", "allstate", "gemini live duplex"]
schema: "article"
faq:
  - question: "What is CVE-2026-145930 (Dirty Wrap) and does my server need a patch?"
    answer: "Dirty Wrap is a privilege escalation in kTLS, the Linux TLS module, disclosed on the oss-sec mailing list December 16, 2026. It lets any unprivileged user escalate to root by overwriting the page cache of any file they can only read. It affects every kernel from v4.20 (December 2018) to v7.4-rc6, and the researcher confirmed the exploit on 6 major distros with default configuration, plus RHEL 8.10 which backported the vulnerable code into its 4.18 kernel. Fixed stable releases shipped December 14: 6.1.195, 6.6.165, 6.12.122, 6.18.68, and 7.3.9. If you run any of those kernel lines, patch now."
  - question: "How do I check if my Linux kernel or container host is vulnerable to Dirty Wrap?"
    answer: "Check your kernel version with uname -r against the fixed stables (6.1.195, 6.6.165, 6.12.122, 6.18.68, 7.3.9). The container angle matters: at least Ubuntu 22.04, Ubuntu 24.04, and SLES 16.1 on AWS load the kTLS module at boot or login, so the bug is reachable inside containers, giving container-to-host root and lateral movement between containers. Temporary mitigation per the advisory: blacklist the tls module in modprobe.d, unload it, and verify lsmod shows no tls. Blacklisting alone is not enough, and restricting unprivileged user namespaces does not help on those distros because they load tls on their own."
  - question: "What does PgBouncer 1.26.2 fix and should I upgrade now?"
    answer: "PgBouncer 1.26.2, released December 15, 2026 and billed as 'Ten for the price of one', fixes 10 CVEs. The headline is CVE-2026-145678: when auth_query returned a NULL password for a user (expired roles or roles with no password), PgBouncer 1.6.0 through 1.26.1 stored the string 'md5' as that user's password and then accepted 'md5' as a valid password. An unauthenticated attacker who knew the role name could log in. It affects plain, md5, and scram-sha-256 auth and defeats the fix for CVE-2025-2291. If you run PgBouncer with auth_query and any expired or password-less roles, upgrade now. The other 9 CVEs cover HBA replication rule confusion, SCRAM empty-password login, a double-free on OOM with prepared statements, auth_query connection reuse privilege escalation, and cross-connection packet bleed."
  - question: "When is the PHP security release on December 17, 2026 and which versions are affected?"
    answer: "PHP announced a critical security release for Thursday, December 17, 2026, landing between 14:00 and 14:30 UTC per the php.net news archive. It addresses vulnerabilities affecting all supported PHP versions. PHP rates the highest severity as CRITICAL but notes those issues require either non-default configuration or uncommon setups. PHP still urges everyone to prepare to upgrade promptly once the versions are published. Technical details land alongside the releases today, so check php.net after 14:30 UTC."
---

**TL;DR:** Patch day. A 7-year-old Linux kernel bug, Dirty Wrap, lets any unprivileged user reach root on every distro tested, and fixes shipped December 14. PgBouncer fixed 10 CVEs including an md5 password backdoor. PHP ships a critical release today at 14:00 UTC. Redis confirmed a token breach. Patch, rotate, audit.

Four infrastructure stories in 48 hours, and none of them involved a model being too smart. The kernel, a connection pooler, a runtime, and a CI token pipeline all broke in a week. The fixes are boring and mandatory. Here is the damage, the deadlines, and what to do today.

## Patch day at a glance

| What broke | Fix or action | Status and deadline |
| --- | --- | --- |
| Linux kernel kTLS, CVE-2026-145930 "Dirty Wrap", unprivileged user to root | Patch to 6.1.195, 6.6.165, 6.12.122, 6.18.68, or 7.3.9; blacklist tls as a stopgap | Fixes live December 14, patch now |
| PgBouncer, 10 CVEs including md5 login backdoor CVE-2026-145678 | Upgrade to 1.26.2 | Released December 15, upgrade now |
| PHP runtime, critical release across all supported versions | Watch php.net and upgrade the moment versions drop | Scheduled today, 14:00 to 14:30 UTC |
| Redis, compromised GitHub tokens, 8.4 MB of backups exposed from 26 databases | Rotate GitHub and CI tokens, check your Redis tier and reseller backups | Incident update December 16, rotation is on you |
| Allstate, near-continuous AI-driven attacks for weeks | Nothing to patch, but note the attack speed | Rolling outages ongoing per the service update |

## Dirty Wrap: 7 years old, and it ends at root

[CVE-2026-145930](https://seclists.org/oss-sec/2026/q4/1214), nicknamed Dirty Wrap, is a privilege escalation in kTLS, the Linux kernel TLS module. The mechanism: an unprivileged user overwrites the page cache of any file they can only read, and the kernel hands them root. No exploit kit, no exotic setup. The researcher confirmed it works on 6 major distros with default configuration unmodified.

The version range is the brutal part. The bug was introduced in kernel v4.20, dated December 23, 2018, and fixed in v7.4-rc6 on December 6, 2026. That is 7 years of kernels. RHEL 8.10 is exposed too, because Red Hat backported the vulnerable code into its 4.18 kernel.

The container blast radius is what should worry anyone running fleet infrastructure. At least Ubuntu 22.04, Ubuntu 24.04, and SLES 16.1 on AWS load the kTLS module at boot or login, so the bug is reachable inside containers. That gives container-to-host root and, at minimum, lateral movement between containers.

Fixes shipped December 14 in the stable releases: 6.1.195, 6.6.165, 6.12.122, 6.18.68, and 7.3.9. If you cannot patch immediately, the advisory's temporary mitigation:

```bash
# blacklist the tls module
echo "install tls /bin/false" | sudo tee /etc/modprobe.d/dirtywrap.conf

# unload it
sudo modprobe -r tls

# verify: this should print nothing
lsmod | grep -w tls
```

Two caveats from the advisory, and they matter. Blacklisting alone is not a complete fix. And restricting unprivileged user namespaces does not help on those distros, because they load tls on their own at boot or login.

The defense that actually works is the boring kind: patched stable kernels, isolated permissions, and hosts where an unprivileged user cannot touch the module set. That is the same posture I run for the private client stacks I maintain, and it is why a bug like this stays a headline for distro fleets instead of a breach for a single tenant.

[Source: oss-sec advisory](https://seclists.org/oss-sec/2026/q4/1214)

## PgBouncer shipped 10 CVE fixes, one is a literal backdoor

PgBouncer [1.26.2](https://www.pgbouncer.org/changelog.html) released December 15, 2026 under the release name "Ten for the price of one". Ten CVEs in one release.

The headline is CVE-2026-145678. When PgBouncer used auth_query and that query returned a NULL password for a user (expired roles with VALID UNTIL in the past, or roles with no password at all), versions 1.6.0 through 1.26.1 stored the literal string 'md5' as that user's password. Then they accepted 'md5' as a valid password. An unauthenticated attacker who knew the role name could log in with the password 'md5'. It affects plain, md5, and scram-sha-256 auth, and it defeats the fix for CVE-2025-2291.

Read that again: a connection pooler that accepted a hardcoded password for any expired role is an auth boundary with a hole in it. The pooler sits in front of your database, which means whoever gets through it gets through to the data.

The other 9 CVEs cover HBA replication rule confusion, SCRAM empty-password login, a double-free on OOM with prepared statements, auth_query connection reuse privilege escalation, and cross-connection packet bleed in transaction and statement pooling. If you run PgBouncer in front of Postgres, upgrade to 1.26.2. If you run it with auth_query and any expired or password-less roles, that upgrade is not optional.

[Source: PgBouncer changelog](https://www.pgbouncer.org/changelog.html)

## PHP's critical release lands today at 14:00 UTC

PHP announced a critical security release for today, Thursday December 17, 2026, landing between 14:00 and 14:30 UTC per the [php.net news archive](https://www.php.net/archive/2026.php). It addresses vulnerabilities affecting all supported PHP versions.

PHP rates the highest severity as CRITICAL but says those issues require either non-default configuration or uncommon setups. They still urge everyone to prepare to upgrade promptly once the versions are published, and the technical details land alongside the releases today.

If you run WordPress, Laravel, or any PHP app, put the upgrade in today's queue now so you can apply it within the hour the details drop. Check php.net after 14:30 UTC.

[Source: php.net news archive](https://www.php.net/archive/2026.php)

## Redis confirmed a GitHub token breach and 8.4 MB of exposed backups

Redis published a [security incident update](https://redis.io/blog/security-incident-redis-development-systems-122026/) on December 16, 2026. On December 14, an attacker used compromised GitHub tokens to add malicious workflows to public and internal Redis repositories. The workflows ran in internal repos and exposed a limited number of credentials.

The part that should land with anyone buying managed storage: the attacker retrieved 8.4 MB of backup data from a small set of 26 entry-level Redis databases purchased through third-party services in Redis-managed storage. Redis contacted the owners of all 26 affected databases directly.

What was NOT affected, per Redis: no confirmed tampering of Redis packages or container images in the distribution logs or Docker Hub activity they reviewed, no official client libraries affected. Redis rotated its APT signing key with a replacement-key process tested.

The builder lesson is simple and it applies to every repo with a GitHub token in CI: CI tokens are production credentials. A token that can push a workflow can run your build pipeline, and your build pipeline can touch production. Rotate them, scope them, and audit them like you audit production secrets. Same discipline I bring to every client stack I take over, and plumbing review pays twice: once in security, once in cost. I broke the cost side down in [how I cut my AI agent swarm from 118M tokens a week](/blog/how-i-cut-my-ai-agent-swarm-from-118m-tokens-a-week/).

[Source: Redis blog](https://redis.io/blog/security-incident-redis-development-systems-122026/)

## Allstate says the AI attacks do not stop

Allstate published a [public service update](https://www.allstate.com/serviceupdate) stating that over the last several weeks it has been attacked almost continuously by artificial intelligence tools designed to break into or disable technology systems. Defending required rolling outages of operating systems, some of which support customer service.

The company says it reversed late fees and reinstated expired policies so customers were not financially harmed, will remediate further impacts, and will advocate for regulation of AI. CEO Tom Wilson, quoted in the update: "Cyberattacks are now a daily occurrence that affect access to much of our lives."

A mid-size insurer absorbing near-continuous AI-speed attacks is the number that matters for the rest of us. The tools driving those attacks lower the cost of hitting every smaller target too, including a vibe-coded MVP that shipped with no review. The gap between "launched" and "audited" is where breaches live.

[Source: Allstate service update](https://www.allstate.com/serviceupdate)

## Quick hit: Gemini Live Duplex 1, the first full-duplex model

Google announced [Gemini Live 1 and Gemini Live Duplex 1](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-live-duplex-1/) on December 16, 2026. Gemini Live Duplex 1 is Google's first full-duplex model: it can see, listen, and talk at the same time. It debuts at #1 overall on the Artificial Analysis Speech-to-Speech index, with Gemini Live 1 at #3.

Gemini Live 1 targets production voice agents: 70+ languages, 2000+ voices, Tau-Bench 3.0 Voice task completion up to 88.0% from 79.2%, and smoother narration while executing multi-step tool calls. Both models get implicit context caching with a 95% discount on cached input tokens, and every audio stream carries an imperceptible SynthID watermark. Developers get them via the Live Interactions API (gemini-live-duplex-1, gemini-live-1) in Google AI Studio, and Gemini Live 1 powers the updated Gemini app experience on mobile.

Same week the plumbing caught fire, the voice layer shipped. That is the split screen of 2026: infrastructure burns, AI ships.

[Source: Google blog](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-live-duplex-1/)

## What to do before tomorrow

1. **Patch the kernel.** Any host on 6.1, 6.6, 6.12, 6.18, or 7.3 lines that is not on 6.1.195, 6.6.165, 6.12.122, 6.18.68, or 7.3.9 needs the update. Container fleets: check whether your distro image loads tls at boot.
2. **Upgrade PgBouncer to 1.26.2.** If you use auth_query with expired or password-less roles, do it today, not this week.
3. **Put php.net in your calendar for 14:30 UTC today.** Have the upgrade command staged so you can apply it within the hour.
4. **Rotate GitHub and CI tokens.** Every repo, every pipeline, every machine that holds one. The Redis incident is a reminder that tokens are production credentials.
5. **Check your Redis tier and reseller backups.** If you bought managed Redis through a third party, confirm your database was not one of the 26 entry-level instances in scope.
6. **Get the stack audited before the holiday freeze.** An audit done now beats an incident response in January.

## The through-line: the plumbing is the attack surface

None of today's damage came from a model being too smart. A kernel module from 2018 ended at root. A connection pooler accepted a hardcoded password. A runtime shipped a critical fix on schedule. A CI token pipeline leaked backups. And an insurer is absorbing attacks at AI speed with rolling outages as the defense.

The fixes are the same four words every time: patch, rotate, audit. Boring, mandatory, and cheaper than the alternative.

If you shipped an AI-built app this year and cannot say whether its kernel is patched, its pooler is current, or its CI tokens are scoped, that is exactly the gap an audit closes. The [IronSource Code Quality and Security Audit](/services/ironsource-audit/) is a line-by-line repo review with a P0/P1/P2 report and a Loom walkthrough, delivered async in 48 to 72 hours, starting at $750. You can see the kind of thing it catches in [what we found scanning AI-built apps](/blog/what-we-found-scanning-ai-built-apps/). And if you would rather build the safe version now, [Production AI Agent Setup](/services/ai-agent-setup/) puts agents on your own server with hard API spend caps and isolated permissions, from $1,500 one-time.

*Sources checked December 17, 2026: the oss-sec advisory for CVE-2026-145930, the PgBouncer changelog, the php.net news archive, the Redis security incident update, the Allstate service update, and the Google blog post on Gemini Live Duplex 1. Every number above comes from one of those.*