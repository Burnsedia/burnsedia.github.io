---
title: "The Things You Trust Got Breached This Week. Verify Your Stack."
description: "Daily tech brief for December 25, 2026: a root backdoor hid in a reviewed anacron bug fix for about a year, ZeroTier disclosed a breach with possible controller-key exposure, KFC Japan says up to 17.45M app records may have leaked via a cloud vendor, Calif built a 0-click AirDrop chain, and Ruby 4.1 shipped post-quantum crypto."
seoTitle: "anacron Backdoor, ZeroTier Breach: Verify Your Stack"
seoDescription: "A Debian maintainer hid a backdoor in a bug fix. ZeroTier got breached. KFC Japan lost up to 17.45M records via a cloud vendor. How to verify your stack."
pubDate: "2026-12-25"
heroImage: "/opensourcesoftware-preview.png"
tags: ["daily brief", "tech news", "security", "anacron", "backdoor", "debian", "zerotier", "data breach", "kfc japan", "airdrop", "zero-click", "ruby", "post-quantum cryptography", "supply chain"]
schema: "article"
faq:
  - question: "What does the anacron backdoor mean for my Linux servers, and how do I check if I am affected?"
    answer: "Google auditors found a backdoor in Debian anacron package versions 2.3-46 through 2.3-53, disclosed on oss-security December 23-24, 2026. It lets an attacker run a single 4KB payload matching a specific sha256 hash as root, which is local privilege escalation, not a remote worm. On Debian or Ubuntu, run dpkg-query -W anacron to see your installed version and update to your distribution's fixed package. Matthew Garrett reports it reached Debian Testing and Ubuntu 26.10 and likely other derivatives, and sat undetected for about a year."
  - question: "What should I do if a vendor I rely on, like ZeroTier, gets breached?"
    answer: "Follow the vendor's published remediation, then verify it. ZeroTier's December 25 status update recommends recreating your networks (new networks use new controller keys), removing and re-enrolling MFA, and watching for unrecognized devices, admins, or settings. ZeroTier says the threat actor could have accessed hosted controller keys but it cannot confirm access and has no evidence of it. Network traffic itself is end-to-end encrypted and cannot be read by ZeroTier."
  - question: "What did the KFC Japan incident expose, and what does it say about third-party vendors?"
    answer: "KFC Japan's December 23 notice says an external provider's cloud data-analytics service was breached on December 18, discovered December 19. Up to about 17.45 million app member records are in the investigation scope, which is not a confirmed leaked count. Possibly exposed: member number, name, phone, birth date, some emails, KFC prepaid card numbers and PINs, and Ponta/V linkage IDs. KFC holds no credit card numbers or login passwords. The data you hand a SaaS vendor is only as protected as that vendor."
  - question: "Should I upgrade to Ruby 4.1 for the post-quantum crypto and memory savings?"
    answer: "Ruby 4.1.0 released December 25, 2026. Railsbench memory drops to 96 MB, 16% less than Ruby 4.0 and the lowest since 3.2. Post-quantum support extends across OpenSSL and RubyGems (ML-DSA gem signing, hybrid PQC key exchange with OpenSSL 3.5+). ZJIT is production-ready but benchmark it: on rubybench it beats YJIT on 30 of 49 benchmarks yet averages about 3% slower on the 16 closest to real applications. The Ruby team's own advice is to keep whichever is faster for your app."
---

**TL;DR:** Checked December 25, 2026: a reviewed Debian "bug fix" hid an anacron root backdoor for about a year. ZeroTier disclosed a breach with possible controller-key exposure. KFC Japan says up to 17.45M records may have leaked through a cloud vendor. Calif turned a patched TLS bug into a 0-click AirDrop chain. Ruby 4.1 shipped post-quantum crypto.

Five stories, one pattern: a reviewed commit, a vendor status page, a SaaS contract, and a security toggle all failed as trust assumptions this week. Here is what happened, with sources, and the concrete check for each.

## anacron: a root backdoor hidden in a reviewed "bug fix"

[Google's oss-security disclosure (December 23-24)](https://www.openwall.com/lists/oss-security/2026/12/24/12), which [hit the Hacker News front page with 613 points](https://news.ycombinator.com/item?id=51041924): during an audit of Debian packages, Google found a backdoor in anacron versions 2.3-46 through 2.3-53. It lets an attacker run a 4KB payload matching one specific sha256 hash as root. The payload is unknown, presumed a stager for further code.

How it got in, per the disclosure:

- The backdoor arrived in a Debian salsa commit that "fixed" bug 1120956, a bug reported by the commit's own author. The fix added hash-checking for anacron files and hid the backdoor inside the new code.
- The trigger: if a `/tmp/anacron-XXXXXXX` file exists and is exactly 4KB, the code decodes a base64-looking string tucked into an error-message array in `readtab.c` into a sha256 hash. If the file matches, its contents run as root via a fake "mailer command."
- Other changes in `main.c` hide the injected job from log output. Google confirmed it works locally by swapping in their own hash and payload.

What the hidden string looked like inside the reviewed code (from the public disclosure, long blob trimmed):

```c
static const char * err_msgs[] = {
    "No error",
    "%s: number out of range on line %d, skipping",
    "%s: invalid hash information on line %d, skipping. Use -H to generate:\n"
    "$ anacron -H /usr/sbin/anacron\n"
    "Hash for anacrontab:\n"
    "AAAAAAABKCDX8ts7Ik86X-Q2VTTTxku_iT9TKb6r1pjTxl-5OWTQ... /* base64 blob trimmed */",
    "%s: Unknown named period on line %d, skipping",
    "Invalid syntax in %s on line %d - skipping this line",
};
```

[Matthew Garrett's analysis (December 24)](https://codon.org.uk/~mjg59/blog/p/anacron-was-backdoored-what-now/) adds the uncomfortable parts: it went undetected for about a year, landed in Debian, Testing, Ubuntu 26.10, and likely derivatives, and was found only because Google audited it. The code was reviewed by someone else before it landed. There was no xz-style social engineering and no runtime performance hit to tip anyone off. It is local privilege escalation, not an immediate remote vector. Many mitigations proposed after xz would not have caught this, because the backdoor was in the codebase itself, not in build artifacts missing from git.

The check: on Debian/Ubuntu, `dpkg-query -W anacron` shows your installed version. If it falls in 2.3-46 through 2.3-53, update to your distribution's fixed package or rebuild from a trusted source. "A maintainer fixed a bug" is a claim. The diff is the evidence.

## ZeroTier: the vendor got breached, and controller keys may be exposed

[ZeroTier's incident notice](https://status.zerotier.com/posts/details/PEAUZTB), updated December 25 at 1:00 AM UTC ([HN thread, 150 points](https://news.ycombinator.com/item?id=51045551)):

- Unauthorized access detected December 21. Preliminary intrusion window: December 18-22, reaching the internal network, databases, limited billing data, and potentially code repositories.
- Response so far: all credentials and security keys rotated, vulnerabilities patched, new servers deployed, monitoring increased. Independent forensics and law enforcement reporting are planned.
- The key risk, in ZeroTier's own words: the threat actor could have accessed ZeroTier-hosted controller keys. With those keys, a sophisticated adversary could modify user network configurations, including adding unauthorized devices. ZeroTier cannot confirm the keys were accessed and has no evidence of it, but is monitoring.
- Traffic through ZeroTier networks is end-to-end encrypted and cannot be read by ZeroTier or any device outside your network.

ZeroTier's recommended actions, verbatim in substance: recreate your networks and migrate devices (all networks created after the notice use new controller keys), remove and re-enroll MFA and save new recovery codes, and monitor for devices, administrators, or settings you don't recognize.

The check: if you run ZeroTier Central networks, do those three things today, and treat "end-to-end encrypted" as a statement about traffic, not about who controls your network configuration.

## KFC Japan: your cloud vendor's breach is your breach

[KFC Japan's official notice (December 23)](https://japan.kfc.co.jp/news_release/8208): an external provider's cloud data-analytics service suffered unauthorized access on December 18, discovered December 19, with unauthorized data extraction operations on customer records.

- Scope: up to about 17.45 million KFC app member records. KFC states explicitly this is the size of the investigation scope, not a confirmed leaked count.
- Possibly exposed: member number, name, phone number, date of birth, email (some customers), KFC prepaid card number and PIN, and external linkage IDs (Ponta member ID, V member number for some customers). Employee data may also be exposed; that investigation is ongoing.
- Not exposed: credit card numbers (KFC holds none) and login passwords (the app uses email authentication).
- Response: access route cut off with the provider, some prepaid-card functions suspended, report filed with Japan's Personal Information Protection Commission. App ordering and reservations work normally. KFC warns customers about phishing calls, SMS, and emails impersonating them.

The check: inventory what customer data you ship to analytics, CRM, and marketing SaaS, know where it lives and who can touch it, and minimize what leaves your infrastructure. The contract with your vendor does not transfer the breach risk away from you.

## Calif: "Contacts Only" was an assumption, not a boundary

[Calif's research writeup (December 24, Stefan Esser)](https://calif.io/research/airdrop): Apple patched CVE-2026-114015, a TLS man-in-the-middle bug (credit: researchers at Substrate, OpenAI, Anthropic, and Katherine Joan Leaver). Most coverage focused on reading plaintext traffic. Calif built the rest of the attack.

The result is a full 0-click chain on iOS 27.3, demonstrated on an iPhone 18 Pro with AirDrop set to "Contacts Only." A laptop holding no key belonging to the phone's owner sends a Christmas-card PDF. Nobody touches the phone. Five links:

1. The TLS bug lets the laptop pass as the phone's owner.
2. AirDrop accepts the PDF and opens it.
3. The PDF exploits the viewer.
4. A second stage escapes the viewer's sandbox.
5. A kernel exploit takes over the phone.

Calif notes the last three links are their own iOS 27.3 exploits, with technical details to come, and publishes indicators of compromise for unified logs and sysdiagnose. Their firmware diff shows the fix landed in 27.3.1 (one changed function in the BoringSSL glue layer). The general mechanic: any exploit that normally needs the victim to open a document gets that step for free from the first two links, turning 1-click into 0-click.

The check: update to iOS 27.3.1 or later. A security toggle is a claim about a boundary. This one did not hold under attack.

## Ruby 4.1: the proactive counterpoint

[Ruby 4.1.0 released December 25](https://www.ruby-lang.org/en/news/2026/12/25/ruby-4-1-0-released/). The hardening shipped before an incident forced it:

- ZJIT (the next-gen YJIT introduced in 4.0) is production-ready. On rubybench as of December 22 it beats YJIT on 30 of 49 benchmarks excluding microbenchmarks, but averages about 3% slower on the 16 closest to real applications. The Ruby team's advice: try it, keep whichever is faster for your app. Run with `--zjit`; in Rails, set `config.yjit = false` and call `RubyVM::ZJIT.enable` in an initializer. Requires Rust 1.85.0+ to build; supports macOS, Linux, and BSD on x86-64 and arm64.
- Memory: railsbench uses 96 MB, 16% less than Ruby 4.0 and the lowest since 3.2. The GC now has 12 slot sizes instead of 5, and small hashes take as little as 64 bytes instead of 160.
- Post-quantum cryptography across the standard libraries: with OpenSSL 3.5+, TLS uses a hybrid PQC key exchange by default, RubyGems signs gems with ML-DSA (`gem cert --build` now creates ML-DSA-65 keys), and dRuby supports PQC over drbssl. PQC remains optional; classical crypto still works.
- Also: per-Ractor garbage collection, YJIT and official binaries on Windows.

The check: if you run Ruby in production, upgrade in staging, benchmark your own workload, and ship it. This is what proactive hardening looks like in a changelog.

## The through-line: verify the boundary, don't trust the label

Each incident maps to one assumption that failed, and one concrete check:

| Incident | The assumption that failed | The concrete check |
| --- | --- | --- |
| anacron backdoor | "A reviewed bug fix is safe" | Read the actual diff; check your package version; rebuild from a trusted source |
| ZeroTier breach | "The vendor's status page means my config is safe" | Recreate networks, reset MFA, watch for unknown devices |
| KFC Japan leak | "The SaaS contract covers my data risk" | Inventory where sensitive data lives; minimize what you ship out |
| AirDrop 0-click | "Contacts Only is a security boundary" | Patch to 27.3.1+; verify boundaries under attack, not by label |
| Ruby 4.1 | (The counterexample: harden before the incident) | Upgrade, benchmark your workload, adopt PQC where it matters |

A plain checklist you can run this week:

```text
1. dpkg-query -W anacron        # affected: 2.3-46 .. 2.3-53, update if matched
2. Recreate ZeroTier networks   # new networks use new controller keys
3. Reset ZeroTier MFA           # delete old authenticator entry, re-enroll
4. List every SaaS that holds customer data, and what fields it holds
5. Patch iOS devices to 27.3.1+ if AirDrop matters to your threat model
6. Stage the Ruby 4.1 upgrade and benchmark before shipping
```

I read code and config for a living as an Atlanta AI systems engineer and PyATL co-organizer, and this week is the clearest argument yet for reading the actual diff instead of the commit message: the [IronSource Code Quality & Security Audit](/services/ironsource-audit/) is a line-by-line repo review from $750 one-time, async, 48-72 hour turnaround. For the vendor-risk side, yesterday's brief covers the same theme from the agent angle: [own the stack your agents run on](/blog/daily-tech-news-2026-12-24-own-your-agent-stack/), and the [private VPS agent guide](/blog/what-is-hermes-agent-private-vps-guide/) shows what owning the boundary looks like in practice.

If you want a second set of eyes on your codebase before your users find the gaps, book a one-off 15-minute intro at [calendly.com/baileyburnsed/15min](https://calendly.com/baileyburnsed/15min), or send your repo and questions async and I will reply with a scoped plan. No recurring calls, ever.

*Sources checked December 25, 2026: Google's oss-security anacron disclosure (Dec 23-24), Matthew Garrett's anacron analysis (Dec 24), ZeroTier's incident notice (updated Dec 25 1:00 AM UTC), KFC Japan's news release (Dec 23), Calif's AirDrop research (Dec 24), and the Ruby 4.1.0 release announcement (Dec 25). KFC's 17.45M figure is investigation scope, not a confirmed leak count; ZeroTier controller-key access is possible, not confirmed.*
