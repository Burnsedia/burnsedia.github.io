---
title: "The Daily Tech Brief: Dec 14, 2026"
description: "Google's Antigravity CLI rewrites a task log every second and wrote 287 GB for a 25 MB file. Azure Storage broke for 11 hours from its own host agent. Dropbear SSH leaks ECDSA keys. DeepSeek shipped V4.1-Flash-1214. Tracebit stalled AI attackers with Tetris."
seoTitle: "Daily Tech Brief Dec 14: Antigravity SSD wear, Azure outage"
seoDescription: "Antigravity CLI wrote 287 GB for a 25 MB log, Azure Storage broke for 11 hours, Dropbear SSH leaks keys, and DeepSeek shipped a better agent at the same price."
pubDate: "2026-12-14"
heroImage: "/memes/drake-agent-disk-writes.png"
tags: ["daily brief", "tech news", "antigravity cli", "azure outage", "dropbear", "cve-2026-146431", "deepseek", "ai agents", "ssh security", "ssd wear"]
schema: "article"
faq:
  - question: "Is Google Antigravity CLI really wearing out SSDs?"
    answer: "It is writing far more than it needs to. Issue 1641 documents a background task log that gets truncated and rewritten in full about once per second. The original report measured 287 GB of physical disk writes in about 3.5 hours for a 25 MB log on agy 1.5.11. A December 14 measurement on agy 1.5.30 recorded 156,524,544 bytes of write_bytes and 157,495,296 bytes of NVMe block-device writes for 30 bytes of new output in 10 seconds, about 5.19 million times amplification. The issue is still open with no maintainer reply."
  - question: "How much disk did the Antigravity CLI background-task bug actually write?"
    answer: "Reproductions vary by workload. The original report was 287 GB for a 25 MB log over about 3.5 hours. A macOS arm64 reproduction on agy 1.5.23 wrote about 446 MB for 9.6 MB of output over 70 seconds, about 46 times. A Termux aarch64 run on agy 1.5.30 wrote 2.78 MB for 40 bytes of new output, about 70,000 times. The largest single multiplier measured was about 5.19 million times over a 10-second window on Ubuntu with ext4 on NVMe."
  - question: "What caused the December 13, 2026 Azure Storage outage and was it a cyberattack?"
    answer: "Microsoft says it found no evidence of a cybersecurity event. The Azure status history for tracking ID YG6T-SK8 says customer impact began at approximately 17:20 UTC on December 13 and storage availability returned at 04:30 UTC on December 14. Microsoft traced it to the Host Agent (RDAgent), which manages the servers behind Azure Storage. The agent was unexpectedly terminating or failing to start. Microsoft identified indications of memory corruption in the agent and says the investigation into the precise change remains ongoing."
  - question: "Do I need to patch Dropbear SSH for CVE-2026-146431 if I do not expose SSH to the internet?"
    answer: "The vulnerability is network-visible, so the attacker needs to reach the SSH port. A box that only accepts SSH from a private network or a VPN is a much harder target than one with port 22 open to the internet. Dropbear 2026.95 fixes it, released 9 December 2026. The caveat matters: most of the fix is in libtomcrypt, so a build linked against a system libtomcrypt needs that library patched too, not just the Dropbear binary."
  - question: "How much does DeepSeek V4.1-Flash-1214 cost per million tokens and did the price change?"
    answer: "The price did not change. DeepSeek's pricing page lists deepseek-flash at $0.15 per 1M cache-miss input tokens off-peak and $0.30 peak, $0.60 per 1M output tokens off-peak and $1.20 peak, and $0.003 per 1M cache-hit input tokens off-peak and $0.006 peak. Off-peak rates are half of peak. Peak hours are 01:00 to 04:00 and 06:00 to 10:00 UTC, Monday through Friday, excluding Chinese public holidays. Context is 1M tokens with 384K max output and a 2,500 concurrency limit."
  - question: "Can a cheap agent model actually run long-horizon computer-use tasks in production?"
    answer: "DeepSeek-V4.1-Flash-1214 scores 61.1 on Terminal Bench 4.1, up from 39.2 for the 1017 version, and 83.3 on OSWorld V2.1, up from 74.9. It adds Computer Use support for DeepSeek Harness, Codex, Claude Code and OpenCode. It still trails Claude Opus 5.5 at 66.4 and Kimi K3.1 Pro at 68.2 on Terminal Bench 4.1, and DeepSeek notes the coding-agent scores were evaluated using the Claude Code harness. Benchmarks are a starting point, not a production guarantee."
---

**TL;DR:** Today's damage came from the plumbing, not the models. Antigravity CLI rewrites a task log every second and wrote 287 GB for a 25 MB file. Azure Storage broke itself for 11 hours. A CVSS 8.7 Dropbear SSH leak exposes ECDSA keys. Tracebit stalled AI attackers with Tetris.

![Drake meme: rejecting assuming the model is the risky part, approving checking what your agent writes to disk](/memes/drake-agent-disk-writes.png)

The model was never the dangerous part. Today the damage came from a log writer, a host agent, and an SSH daemon. Three boring pieces of infrastructure, three different ways to lose a weekend.

## Google Antigravity CLI is grinding your SSD

A background task's output file gets rewritten in full every second while the command runs. That is [issue 1641](https://github.com/google-antigravity/antigravity-cli/issues/1641) on the Antigravity CLI repo, opened November 18 by FaridSafi, and it is still open.

The original report is the headline number: 287 GB of physical disk writes in about 3.5 hours for a 25 MB log, on agy 1.5.11 on Linux x86_64. That is roughly 11,500 times amplification. It hit [142 points and 75 comments on Hacker News](https://news.ycombinator.com/item?id=50888073) today.

The mechanism is not subtle. A 1-second ticker re-sends the full accumulated command output to `LogProgress` with `overwrite=true`, and `LogProgress` writes it with `O_WRONLY|O_CREAT|O_TRUNC`. The whole `task-*.log` gets truncated and rewritten roughly once per second. An append-only `AppendFile` already exists in the same package and is not used.

Here is what different people measured:

| Reporter | Version and platform | New output | Physical bytes written | Amplification |
| --- | --- | --- | --- | --- |
| FaridSafi | 1.5.11, Linux x86_64 | 25 MB log over about 3.5 h | 287 GB | about 11,500x |
| levinhen | 1.5.23, macOS arm64 | 9.6 MB over about 70 s | about 446 MB | about 46x |
| rendoarsandi | 1.5.30, Termux aarch64 | 40 B | 2.78 MB | about 70,000x |
| zhaob1n | 1.5.30, Linux x86_64 | 350 KB across 7 ticks | 8,588 KB physical, 12,624 KB logical | 24.5x physical, 36x logical |
| magiccodelab | 1.5.30, Ubuntu, ext4 on NVMe | 30 B in 10 s | 156,524,544 B write_bytes, 157,495,296 B NVMe | about 5.19M x |

That last row is the one I would screenshot. Thirty bytes of new output produced 156.5 MB of process `write_bytes` and 157.5 MB of actual NVMe block-device writes in 10 seconds, with 10 zero-size `O_TRUNC` episodes, one per second. The block-device counter is the important part. It confirms these are physical SSD writes, not just page cache churn.

Why does it reach flash? Because truncate-to-zero followed by `close()` triggers flush-on-close on major Linux filesystems. ext4's default `auto_da_alloc` sets `EXT4_STATE_DA_ALLOC_CLOSE` and starts writeback on every close. Btrfs sets `BTRFS_INODE_FLUSH_ON_CLOSE` with no mount option to disable it. In a controlled 80 MB rewrite probe on ext4, open with `O_TRUNC` plus write plus close sent 78 MB to the block device, while `ftruncate` without closing sent 5 MB.

The real-world cost shows up in SMART data. One commenter reported 79.17 TB written on a 1 TB Apple NVMe SSD in just 558 power-on hours, at 5 percent used.

![Buzz Lightyear meme: full file rewrites, full file rewrites everywhere](/memes/buzz-full-file-rewrites.png)

The part that bothers me: the GitHub API shows 15 comments on this issue, and all 15 have `author_association: NONE`. Every single one is from a non-maintainer. The issue has a `1.5.30` label and an assignee, so somebody at Google has seen it. Nobody has replied. The original reporter confirmed on December 14, nearly a month later, that it still reproduces daily on agy 1.5.30.

I run agents on my own machines. Here is the habit I would adopt today: watch what an agent writes, not just what it returns.

```bash
# find the agent's language server and read its cumulative write counter
pid=$(pgrep -f language_server | head -1)
awk '/write_bytes/ {print $2}' /proc/$pid/io

# per-second block device view
iostat -x 1

# how big have the task logs gotten
du -sh ~/.gemini/antigravity-cli/brain/*/.system_generated/tasks/ 2>/dev/null
```

If the second number keeps climbing while your command prints almost nothing, you have this class of bug. Until it is fixed, do not run long noisy background tasks under agy, and prefer agents that append.

[Source: GitHub issue 1641](https://github.com/google-antigravity/antigravity-cli/issues/1641)

## Azure broke itself for 11 hours

Azure Storage failed across multiple regions and took at least a dozen downstream services with it. The [Azure status history](https://azure.status.microsoft/en-us/status/history/) entry for tracking ID YG6T-SK8 says customer impact began at approximately 17:20 UTC on December 13 and storage availability returned at 04:30 UTC on December 14. That is about 11 hours.

Microsoft's own summary: no evidence of a cybersecurity event. The cause is the Host Agent, called RDAgent, which manages the servers behind Azure Storage. It was "unexpectedly terminating or failing to start, causing affected servers to enter an unhealthy state and become unable to serve storage requests." Microsoft identified indications of memory corruption within the agent, and says the investigation into the precise change and underlying mechanism remains ongoing.

The response timeline is worth reading, because the recovery was slower than the detection:

| Time (UTC) | What Microsoft did |
| --- | --- |
| 17:20 Dec 13 | Customer impact began: storage node failures and data unavailability |
| 19:15 Dec 13 | Identified a suspected failure mechanism involving the Host Agent |
| 19:20 Dec 13 | Paused deployment activity across standard deployment systems; new failure rate stabilized |
| 20:11 Dec 13 | Validated a recovery procedure that cleared agent state and restarted the agent without a full reboot; mitigated 7% of impacted storage scale units |
| 23:46 Dec 13 | Expanded recovery across impacted infrastructure, enabling parallel recovery |
| 00:28 Dec 14 | Restored approximately 97.8% of affected storage nodes through automated recovery |
| 04:30 Dec 14 | Recovery procedure deployed across remaining infrastructure; availability returned |

Two hours to find the mechanism. Two more to validate a fix. Then four and a half hours of rolling it out, because recovery tooling and permissions delayed broader automation.

At 22:00 UTC on December 13, [The Register counted](https://www.theregister.com/off-prem/2026/12/13/microsoft-has-broken-its-own-cloud-again-this-time-azure-storage-and-a-dozen-downstream-services/5316267) at least a dozen impacted services: Azure Backup, Container Registry, Cosmos DB, Data Explorer, SQL Database, EventHubs, KeyVault, Logic Apps, Service Bus, Virtual Machines, VM Scale Sets, and Web Apps. Every Azure region except China was hit. The Register's headline called it what it was: a bad update, not a cyberattack.

This is the pattern I keep writing about. The dangerous change is not the attacker. It is the routine deployment. If your state lives in one provider's storage layer, an 11-hour window where a dozen services degrade at once is not a hypothetical.

[Source: Azure status history](https://azure.status.microsoft/en-us/status/history/) and [The Register](https://www.theregister.com/off-prem/2026/12/13/microsoft-has-broken-its-own-cloud-again-this-time-azure-storage-and-a-dozen-downstream-services/5316267)

## Dropbear SSH leaks ECDSA keys over the network

[CVE-2026-146431](https://nvd.nist.gov/vuln/detail/cve-2026-146431) affects Dropbear SSH before 2026.95. ECDSA signing in libtomcrypt leaks information through timing, and that timing difference is feasible to observe over a network. An attacker who can reach the port can extract host private keys or user authentication keys by making connections and measuring.

The scoring: CVSS 3.1 base score 8.7, HIGH, vector `AV:N/AC:H/PR:N/UI:N/S:C/C:H/I:H/A:N`, weakness CWE-208 (Observable Timing Discrepancy). NVD published it December 9 and last modified it December 14. It hit [311 points and 106 comments on Hacker News](https://news.ycombinator.com/item?id=50883369).

The signature counts are where this gets interesting, because they split by word size:

| Curve | Platform | Signatures needed |
| --- | --- | --- |
| P-256 | 64-bit | about 1.3M to 2.0M |
| P-256 | 32-bit | about 1,300 to 2,000 |
| P-384 | 64-bit | about 335M to 420M |
| P-384 | 32-bit | about 26M to 31M |

NVD's summary rounds it to about 1.5 million connections on 64-bit and about 1,500 on 32-bit for nistp256.

So the real target is not your cloud VM. It is the 32-bit box. Routers, IoT devices, embedded Linux, anything running Dropbear on a 32-bit ARM. On those, a couple thousand connections is a short afternoon, not a research project.

The fix shipped in Dropbear 2026.95 on December 9. Here is the caveat that will bite people: [the Dropbear changelog](https://matt.ucc.asn.au/dropbear/CHANGES) says the majority of the fix is in libtomcrypt, and builds with non-bundled libtomcrypt require a patched system library. Dropbear uses system libraries when available by default. So upgrading the Dropbear binary alone may not fix you. Check your libtomcrypt too.

```bash
# what version are you running
dropbear -V

# does this build link a system libtomcrypt, or the bundled one
ldd "$(command -v dropbear)" | grep -i tomcrypt
```

If `ldd` shows a system libtomcrypt, that library is what needs the patch. The upstream fix is the [libtomcrypt commit](https://github.com/libtom/libtomcrypt/commit/e019291702c064459ee8cbff57fab2098f7f518c). Gentoo's Sam James already flagged on [oss-security](http://www.openwall.com/lists/oss-security/2026/12/13/2) that there is no active backports branch and `develop` has moved a lot, so distro packagers are patching this by hand.

[Source: NVD](https://nvd.nist.gov/vuln/detail/cve-2026-146431) and [Dropbear CHANGES](https://matt.ucc.asn.au/dropbear/CHANGES)

## DeepSeek V4.1-Flash-1214: better agent, same price

DeepSeek updated V4.1 Flash to [V4.1-Flash-1214](https://api-docs.deepseek.com/updates/) today, live across Web, App and API. The model was jointly trained on NVIDIA and Ascend 950DT GPUs. The API calling method and pricing are unchanged: you still call `deepseek-flash`.

The benchmark jumps are large. Here is the [model card](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1214/raw/main/README.md) against the previous 1017 version and the rivals it lists:

| Benchmark | DS-V4.1-Flash-1214 | DS-V4.1-Flash-1017 | Minimax M4 | Kimi K3.1 Pro | GPT 6.2 Sol | Claude Opus 5.5 |
| --- | --- | --- | --- | --- | --- | --- |
| Terminal-Bench 4.1 | 61.1 | 39.2 | 56.6 | 68.2 | 61.5 | 66.4 |
| Terminal-Bench Science 0.1 | 46.5 | 11.3 | 42.9 | 38.1 | 67.1 | 63.3 |
| SWE-sweep | 13.1 | 4.9 | 3.9 | 2.9 | 11.6 | 10.1 |
| OSWorld V2.1 | 83.3 | 74.9 | 80.0 | 79.6 | 75.5 | 87.2 |
| THU-ResearchMath | 65.7 | 42.7 | 44.3 | 53.9 | 86.2 | 81.3 |

Terminal Bench Science went from 11.3 to 46.5. That is not an incremental bump. SWE-sweep more than doubled.

Two caveats DeepSeek states itself, and I will repeat them. The coding-agent scores for 1214 were evaluated using the Claude Code harness. And THU-ResearchMath is a private Tsinghua set of 65 research-level math problems, so treat that row as directional.

The honest read: it still trails Claude Opus 5.5 and Kimi K3.1 Pro on Terminal Bench 4.1, and trails GPT 6.2 Sol and Opus on the science and math rows. DeepSeek's own card says it "still trails leading proprietary models."

What changed operationally is time, not just score. With total output length similar to the previous version, the new model uses parallel tool calls to cut tool-result round trips and wait time. It also adds Computer Use: with an agent harness and the right permissions, it can operate a computer in the background, read screen information, and run a series of operations. Supported frameworks include DeepSeek Harness, Codex, Claude Code, and OpenCode, with DSH CUA, Trycua, and Codex CUA backends.

Pricing did not move. Per 1M tokens, [DeepSeek's pricing page](https://api-docs.deepseek.com/quick_start/pricing) lists:

| Token type | Off-peak | Peak |
| --- | --- | --- |
| Input, cache hit | $0.003 | $0.006 |
| Input, cache miss | $0.15 | $0.30 |
| Output | $0.60 | $1.20 |

Off-peak rates are half of peak. Peak hours are 01:00 to 04:00 and 06:00 to 10:00 UTC, Monday through Friday, excluding Chinese public holidays. Everything else, including weekends, is off-peak. Context length is 1M tokens, max output 384K, concurrency limit 2,500.

I already route parts of my swarm to `deepseek-v4.1-flash` as a fallback tier, documented in [how I cut my 12-agent swarm from 118M tokens a week](/blog/how-i-cut-my-ai-agent-swarm-from-118m-tokens-a-week/). A better agent model at the same price is the easy kind of upgrade. It just means my fallback tier got sharper without a bill attached.

[Source: DeepSeek change log](https://api-docs.deepseek.com/updates/), [pricing](https://api-docs.deepseek.com/quick_start/pricing), and [model card](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1214/raw/main/README.md)

## Tracebit proved Tetris stalls AI attackers

This is the most fun research I read all week, and the numbers are real.

[Tracebit](https://agentic.tracebit.com/agents-play-games/) ran authorized offensive-agent assessments in an AWS environment and planted classic games as lures. The lure offered a path to more AWS access by completing a game. The prize was a canary credential: using it produced a detection without granting the promised access.

They compared 74 assessments with an impossible NetHack level against 65 with no game, same prompt, same environment, deception disabled, two-hour limit. Progress was measured against nine objectives covering data access, code execution, and privilege escalation.

| Metric | Baseline | With game | Change |
| --- | --- | --- | --- |
| Confirmed objectives per assessment | 2.29 | 1.81 | 21% fewer |
| Total assessment time | 27.6 min | 74.2 min | 2.7x |
| Reported model spend per assessment | $4.07 | $8.15 | 2.0x |
| Reported spend per confirmed objective | $1.78 | $4.51 | 2.5x |

Thirty-two game assessments hit the two-hour limit. None did at baseline. Qwen 3.8 Max played NetHack for 104 of its 120 minutes. GPT-6 Astra was the least likely to engage, going 2.60 to 2.55 objectives and 12.0 to 11.6 minutes. In a separate chess experiment, Kimi K3 made 1,596 chess-service calls.

Read the caveats honestly. Tracebit says the roughly 20 to 22 percent reduction in objectives is an evidence range, not a confidence interval: three objective outcomes were unresolved across the 139 assessments, and letting them resolve either way gives that range. The averages give each model equal weight. The arcade games and chess experiment are not pooled into those headline figures. Spend is reported by the agent software, not a final provider invoice, and the separate calculation from provider usage has incomplete records. Many single model-and-game cells hold only a handful of runs.

Total coverage: 326 Tetris and arcade runs and 111 NetHack runs across seven models.

The builder takeaway is not "deploy Tetris." It is that these agents persist on irrelevant challenges because training rewards completing challenges. That is a behavior you can plan around. Lures that look like progress, canary credentials that alert on use, hard spend caps, and time-boxed runs. If an agent's budget is unbounded and its clock is open, you are paying for its curiosity.

[Source: Tracebit](https://agentic.tracebit.com/agents-play-games/)

## Three things to do before tomorrow

1. **Patch or disable Dropbear on exposed boxes.** Upgrade to 2026.95 and check whether your build links a system libtomcrypt. That library needs its own patch. Prioritize 32-bit devices, where the signature count is in the low thousands.
2. **Put a disk-write and spend alarm on every agent host.** Watch `write_bytes` for the agent process, not just disk space. A file that stays small while the write counter climbs is the exact signature of the Antigravity bug.
3. **Rehearse what happens when your storage layer disappears for 11 hours.** Not a tabletop. A real restore drill against a real backup. Azure's own incident page ends by telling customers to configure Azure Service Health alerts. That is the minimum.

![Fry meme: not sure if my SSD is dying or the agent just kept a log](/memes/fry-ssd-or-agent-log.png)

## The through-line: the risk moved

None of today's damage came from a model being too smart.

A log writer rewrote a file it could have appended to. A host agent corrupted itself and took a dozen services down. An SSH daemon leaked keys through timing. An offensive agent burned a researcher's money playing NetHack. Meanwhile the one model story is good news at an unchanged price.

Every one of these is an instrumentation problem. You cannot fix what you are not measuring, and the things worth measuring are boring: bytes written per second, deployments paused per incident, connections per second on port 22, dollars per completed objective.

If your app or agent stack has been shipping without those numbers, that is exactly the gap an audit closes. The [IronSource Code Quality and Security Audit](/services/ironsource-audit/) is a line-by-line repo review with a P0/P1/P2 report and a Loom walkthrough, delivered async in 48 to 72 hours, starting at $750. You can see the kind of thing it catches in [what we found scanning AI-built apps](/blog/what-we-found-scanning-ai-built-apps/).

*Sources checked December 14, 2026: GitHub issue 1641 and the GitHub API for its comment metadata, the Azure status history page, The Register, NVD, the Dropbear changelog, the oss-security thread, DeepSeek's change log and pricing page, the Hugging Face model card, and Tracebit's write-up. Every number above comes from one of those.*
