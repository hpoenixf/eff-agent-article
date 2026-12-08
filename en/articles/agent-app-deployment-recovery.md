---
title: "Deploying a Personal AI Agent Without Building a Platform"
description: "Use one synthetic research brief to connect host sizing, first deployment, database choice, background jobs, releases, and recovery."
readingBrief:
  takeaways:
    - "Define the evidence of delivery before choosing a server, database, or worker topology."
    - "Size for cold-start peaks, data growth, and tolerated downtime rather than counting visitors."
    - "Treat application rollback, data recovery, and notification reconciliation as distinct operations."
  appliesTo:
    - "Developers preparing to self-host a personal Agent."
  notFor:
    - "Provider pricing comparisons or high-availability certification."
---

# Deploying a Personal AI Agent Without Building a Platform

Here is the first test I would give a server: generate a synthetic morning brief while my laptop is closed, then reboot and open the previous brief at its original link. An upgrade should not make today's job vanish. A replacement machine should not have to ask the model for an imitation of yesterday's report. This is a teaching scenario, not an account of a production incident or a particular host.

## Complete one useful path with minimal infrastructure

Start with three things the deployment must leave behind: a report ID that works again tomorrow, a job record with a meaningful outcome, and a receipt identifying what actually ran. Send notifications only after the report is saved. A model response, an HTTP 200, and a line saying “finished” in a process log are all useful signals; none can reopen the original report.

| First choice | When it is enough | What should make you reconsider |
| --- | --- | --- |
| One Linux instance | Planned downtime is acceptable and you can recover both the web app and database together | Sustained contention or a host recovery time you can no longer tolerate |
| SQLite or PostgreSQL on the host | SQLite fits low write contention with a well-managed local file; PostgreSQL helps web and worker processes coordinate writes | Independent scaling, cross-host writes, separate maintenance, or finer recovery points |
| Compose or native service supervision | You can explain how each component starts, receives config, and preserves state | You need to coordinate multiple hosts or failure domains, not just unify a few commands |
| One protected HTTPS entry point | The proxy exposes the application and the database remains private | Separate identity boundaries, domains, or traffic policies are actual requirements |

When comparing a Tencent Cloud bundled instance with a general-purpose VM, start with the region, network paths, disk growth, backup location, and maintenance window instead of a promotional price. A bundle is less work when its limits match your needs; use the more configurable option when independent networking, storage, or firewall controls matter. Measure reachability and latency from the people who will use it, and check the model-provider path separately. A responsive page says little about the upstream model connection. Consult the provider's current terms for price, bandwidth, and local requirements.

Size from a representative synthetic overlap: one browser reads history, one job parses a PDF, and the database writes a delivery record. Measure idle operation, the first request after restart, and overlap; watch memory, CPU, disk and response times. Two sample briefs per day, at 8 MB each including text, charts and source documents, come to roughly 1.44 GB for 90 days before indexes, logs, image layers, temporary backup space, and headroom. That is not an instance recommendation. It illustrates why retained documents and charts can matter more than visitor counts. The host also needs room to create a backup before that backup can leave it.

Use the [Compose, PostgreSQL and HTTPS exercise](/en/articles/agent-app-compose-first-deployment) to prove that a report actually comes back from disk before adding long model calls, exports, or recurring jobs.

## What did staging actually verify?

Delivery crosses three boundaries: source becomes an artifact, an artifact becomes a running service, and a running service produces a result someone can reopen. Staging earns its keep by proving the last boundary in isolation, not by getting a subdomain. A stage that shares production data, identity, or mail recipients is unsafe for freely testing restarts, migrations, and retries.

The [release identity guide](/en/articles/agent-app-fixed-preview-release) separates source SHA, artifact digest, and environment binding. Promote the verified artifact where possible; if the platform rebuilds, record the second artifact and repeat the short user-path check against the live entry point. Byte equality does not establish which database or outbound settings production uses.

## Recover more than Git

“Yesterday's report disappeared” has two very different answers. If the app points at the wrong database, correct the binding and reopen the original ID. If the original storage is gone, restore the original version from backup. Neither calls for rerunning the model. A rerun may change the conclusion, create a second job, and cost more; it cannot tell you whether the earlier email already went out.

Carry one sample through four gates: read it after the first deployment; read it in a new process after promotion; deliberately connect to the wrong database and prove the app notices; recover it in isolation without making model calls or sending messages. Fix the first failed gate before buying a more elaborate platform.

**Choose the next guide by the question you face.** Use [database readiness](/en/articles/agent-app-database-readiness) for a connection that is not enough; [background jobs](/en/articles/agent-app-durable-job-queue) for schedules and execution; [connection diagnostics](/en/articles/agent-app-connection-diagnostics) for a broken path; and [cold recovery](/en/articles/agent-app-postgres-cold-restore) for bringing reports, attachments and delivery records to another environment. For supported Open ETF Agent installation, use its [public deployment documentation](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/deployment-recovery.md). The [application roadmap](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.md) distinguishes current support from planned work.
