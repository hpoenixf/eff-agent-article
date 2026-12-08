---
title: "Choosing an Agent Database: A Connection Is Not Readiness"
description: "Move from local SQLite to managed PostgreSQL while separating connection pooling, migration permissions, database identity and application readiness."
readingBrief:
  takeaways:
    - "Choose SQLite or PostgreSQL based on concurrent writes, hosting and recovery contracts."
    - "Short transaction consumers and session-dependent migrations need different connection semantics."
    - "Liveness, readiness and actual report readback are different checks."
  appliesTo:
    - "Personal Agent developers deploying long-running research or migrating databases."
  notFor:
    - "Database performance rankings or certification of a completed cloud migration."
---

# Choosing an Agent Database: A Connection Is Not Readiness

Suppose I move a personal research tool from my laptop to a cloud host. Its web page loads and SELECT 1 works, but yesterday's report is missing. The application may have connected successfully to the wrong database, rather than failed to generate the report.

This is a design exercise using synthetic databases and research tasks, not a production migration claim.

## Decide the data lifecycle first

| Situation | Starting point | Additional responsibilities |
| --- | --- | --- |
| Single host, modest contention, fixed disk | SQLite | File path, backups, concurrent writes and recovery |
| Multiple workers and application instances | PostgreSQL | Connections, transactions, migrations and recovery |
| Serverless web with persistent workers | Managed PostgreSQL | Short-lived client pools, worker data source and execution budgets |

SQLite is not just for teaching. It removes a separate database service but requires persistent storage and a supported concurrency model. PostgreSQL can coordinate several processes; copying tables alone does not migrate a system. Report identities, task state, authorization, effect receipts and historical readback must survive the move.

A SQLite database is not always just one file. In WAL mode, copying only the main file while the app is running is not a reliable way to include committed data. Use SQLite's [Online Backup API](https://www.sqlite.org/backup.html) or a supported copy procedure after quiescing writes, then validate a restore. If that maintenance model is acceptable, transactions are short, and no remote coordination is necessary, SQLite can remain the right choice. PostgreSQL lets multiple processes share durable locks, transactions and state; putting it in a separate container does not by itself make anything faster.

Self-managed PostgreSQL costs more than the VM bill: who handles major upgrades, is there space for a full dump, and how soon will that backup leave the host? Hosting shifts some operational responsibility, but the provider cannot know which environment your application meant to use. Before a migration, inventory the business IDs worth preserving, versioned objects outside the database, and the roles actually used by the web app and workers.

## Three connection modes are not three databases

A PostgreSQL provider can expose direct, session-pooled and transaction-pooled connections. For example, [Supabase's connection guide](https://supabase.com/docs/guides/database/connecting-to-postgres) recommends transaction pooling for short-lived functions. Its shared transaction pool cannot preserve session state across transactions and restricts named prepared statements. Prefer a direct connection for migrations and backup or restore; if using session pooling, verify the tool and network path support the required session semantics.

Application-side pooling and provider-side pooling are separate. Twenty warm instances each reserving ten connections imply a potential 200 client connections, not ten. This is a capacity estimate, not measured utilization. Limit per-instance connections first and increase them based on observed contention rather than masking exhaustion with reconnects.

## Ask the right readiness question

Design a deployment identity table writable by the migration role and readable by the application, alongside a schema-migration ledger. This is a synthetic SQL contract, not a reproduction of an existing project:

```sql
SELECT environment_id FROM deployment_identity;
SELECT version FROM schema_migrations;
```

Compare the returned unique environment identity and required migration set with trusted configuration for this release. Validate TLS certificates and hostnames. An identity marker does not replace credentials and network isolation, and a mismatch must not cause the application to rewrite the marker.

| Check | Expected result |
| --- | --- |
| Liveness | HTTP process responds independently of external database availability |
| Readiness | Intended database, required migrations and necessary application reads |
| User path | Read the original task and report IDs; have the worker claim a synthetic task |

Isolate staging credentials and databases. Separate migration and application roles; a readiness check does not need administrator privileges. Return generic health states rather than connection strings or internal hostnames.

### The wrong database may have the right name

Stage and production can both be called `research`. A wrong URL can still authenticate, and the same report ID might even exist in both places. Provision the deployment marker with the migration or bootstrap process. The application's readiness check must never “fix” it. A restored sandbox initially contains the source environment's marker; only an explicit operations step should rebind it after the target's isolation and blocked outbound effects have been verified.

Try a connection budget. If the database allows 60 connections, reserve 10 for administration and migrations and 5 total for two workers. That leaves 45 for the web tier. Nine instances capped at five each already consume that whole budget; a laptop pool size does not translate directly. Transaction pooling can cut down long-lived database-side connections, but a transaction waiting for the model still holds a backend and may hold locks. Keep only the SQL that must commit together inside that transaction.

## An acceptance test designed to fail

Prepare two isolated databases with the same schema but distinct environment markers. Connect to the correct one and record a report ID. Point the application to the other one: readiness should fail even though SELECT 1 succeeds. Then remove a required migration marker, revoke read access and restart the worker, observing distinct failure states. No private holdings are needed.

Open ETF Agent already has [hosted PostgreSQL documentation](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/hosted-project-postgres.md). The table names and interface above are independent designs, not implementation claims. Further self-hosting and observability work is in the [application roadmap](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.md); preserve task identity across the [durable job queue](/en/articles/agent-app-durable-job-queue).
