---
title: "Deploying a Personal AI Agent Without Building a Platform"
description: "Start with one host and separate source, artifacts, environment bindings and durable data to make deployment and recovery verifiable."
readingBrief:
  takeaways:
    - "Complete a real user path before adding infrastructure."
    - "Verify artifact identity and environment bindings, not just the Git SHA."
    - "Recovery requires isolated data readback, not only rebuilding code."
  appliesTo:
    - "Developers preparing to self-host a personal Agent."
  notFor:
    - "Provider pricing comparisons or high-availability certification."
---

# Deploying a Personal AI Agent Without Building a Platform

Suppose my personal research Agent generates a morning briefing after my laptop is closed. The first question is not which orchestration platform to use. It is whether yesterday's report and jobs remain available on a replacement host. This is a self-hosting design exercise, with synthetic examples and proposed checks rather than a claim of cloud acceptance.

## Complete one useful path with minimal infrastructure

| Responsibility | Starting point | When to add complexity |
| --- | --- | --- |
| Application and background execution | One Linux host, web process, supervised worker | Concurrency or isolation exceeds the host |
| Data | SQLite or separate PostgreSQL | Explicit multi-process, remote access and recovery requirements |
| Entry | HTTPS reverse proxy and application authentication | Actual multi-region traffic requirements |
| External services | Controlled adapters | Independent budgets, throttling or provider replacement |

Do not expose the database directly to the Internet. Keep model secrets server-side. Submit a research task with a synthetic account and check that its report remains readable by the original ID after restart. Check HTTPS, authentication and downloads separately.

## What did staging actually verify?

Source commit, immutable artifact and environment binding are three different objects. A shared Git SHA does not establish identical artifacts, database identity or background switches. Promote the tested artifact on compatible environments; if separate builds are required, record and qualify both without claiming byte equality.

A Linux exercise in an empty directory:

```sh
printf 'sample release\n' > demo-release.txt
sha256sum demo-release.txt > demo-release.sha256
sha256sum -c demo-release.sha256
printf 'changed\n' >> demo-release.txt
sha256sum -c demo-release.sha256
```

The first check should pass and the second fail. This unexecuted example tests byte comparison, not a live release or trustworthy build provenance. Record the actual running artifact, database identity and user-path result. Isolate staging data and notification targets from production.

## Recover more than Git

Git restores code but cannot tell which notification was sent or which report completed yesterday. Protect backups of jobs, report revisions and external-effect receipts. Use the [PostgreSQL backup guide](https://www.postgresql.org/docs/current/backup.html) and choose frequency from tolerated data loss. Restore into an isolated database, disable schedules and outbound delivery, then read back the original report, task and delivery IDs. Measure recovery time; rerunning work is not readback.

Investigate entry, database, worker and business readback separately; a single HTTP 200 cannot prove all four. Open ETF Agent has [deployment recovery documentation](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/deployment-recovery.md). Further self-hosting improvements are in the [application roadmap](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.md).
