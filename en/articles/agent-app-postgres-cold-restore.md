---
title: "Cold Recovery for a Personal Agent: Restore Original Reports from PostgreSQL Backup"
description: "Define what must be recovered before choosing backups, then prove isolated readback of original reports, jobs, attachments, and delivery identities."
readingBrief:
  takeaways:
    - "Git and database backups cover different recovery responsibilities."
    - "A logical dump does not include every cluster role or external file."
    - "Disable external effects during restore and read original identities rather than rerun."
  appliesTo:
    - "Operators with persistent Agent reports, jobs and delivery records."
  notFor:
    - "In-place production restore, high-availability SLAs or measured RPO/RTO claims."
---

# Cold Recovery for a Personal Agent: Restore Original Reports from PostgreSQL Backup

If a personal research Agent loses its entire host, remote Git can restore code but not reports users already saw. Even a database backup may be insufficient without the compatible schema, storage permissions and referenced report files.

This is a cold-restore design that never overwrites the original database or sends real messages. Assume PostgreSQL stores jobs, report revisions and delivery records. Independently stored files need matching protected backups.

## Choose the recovery point before choosing a command

Suppose a logical snapshot was taken at 08:00, a new brief was saved at 08:10, the provider accepted its notification at 08:20, and the host failed at 08:45. An 08:00 dump contains neither the new brief nor its receipt. A missing send record after restore does not prove the message was never sent. The database can move backward in time; an inbox cannot. These times illustrate the boundary, not an observed recovery time.

If the window after the last snapshot is acceptable, an off-host logical backup is a straightforward starting point to rehearse. If you need to recover closer to failure, consider [PostgreSQL base backups and WAL archiving](https://www.postgresql.org/docs/17/continuous-archiving.html) or the provider's point-in-time restore, and validate the actual retention window and restore time. A logical dump is not the base backup for WAL replay. In either design, every required attachment needs a readable version. Backing up the database more often does not automatically fix a gap in separate file storage.

## Define scope and an isolated target

Before backup, record database version, required extensions, roles, application artifact and migrations. Select three synthetic IDs: a committed report, an executed task and a delivered notification. Preserve their content digests and state rather than merely counting rows.

[PostgreSQL pg_dump](https://www.postgresql.org/docs/current/app-pgdump.html) exports one database, not all cluster-wide roles and tablespaces. Recover roles from controlled configuration or independent secure backups. Verify corresponding object storage and decryption capability for external artifacts. Store backups independently of the host that might fail.

## Restore into an isolated empty database

These commands assume verified libpq service entries, a source used for read-only export, and a separate empty target. Prepare compatible extensions, versions, roles and restore privileges. Never put passwords into commands, and restore only trusted backups.

```sh
umask 077
pg_dump --format=custom --no-owner --file=research.dump "service=research_source"
sha256sum research.dump > research.dump.sha256
sha256sum -c research.dump.sha256
pg_restore --list research.dump
# Only after independently verifying the isolated target is empty:
pg_restore --exit-on-error --single-transaction --no-owner --no-privileges \
  --dbname="service=research_restore_sandbox" research.dump
```

Do not use --clean or overwrite an existing database. With --no-owner and --no-privileges, the restoring role owns objects and original grants are not reproduced; configure and verify least-privilege application access separately. A successful script exit proves only that database operation.

### Disable effects before the first process starts

Remove access to real mail, webhooks, and models at the configuration and network layers, then start a readback-only process. Do not start the whole service and navigate to settings to turn things off: catch-up logic may already have executed. Record target identity, backup time, original IDs, and the missing interval. Reconcile sends after 08:00 against trusted external receipts or another ledger before returning to normal operation. Do not resend unknown effects automatically.

## Verify recovered user outcomes

Before starting a new process, disable schedules, external notifications and model calls. Check the isolated environment identity so the test cannot read or write the source database.

| Readback | Acceptance |
| --- | --- |
| Original report ID | Same revision and digest as the backup, correct access |
| Original task ID | Inspectable execution identity and state; unknown does not become pending |
| Original delivery ID | Known or unknown receipt preserved, no automatic resend |
| External attachments | Correct object version and digest, no broadened access |

RPO concerns tolerated loss of recovery points; RTO concerns tolerated time to service recovery. Select backup frequency and archival strategy accordingly. A logical export duration is not measured service recovery. Record actual RPO/RTO in a complete rehearsal and evaluate WAL archiving or point-in-time recovery if required.

Measure service recovery from detection through finding the backup, preparing the host, restoring, starting the app, and completing the first authorized business read. Time each separately so you know what to improve. Timing only `pg_restore` measures database import, not service recovery.

This is an independent exercise, not an actual restore of a real database. Open ETF Agent documents [deployment recovery](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/deployment-recovery.md); further improvements are in the [application roadmap](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.md). Combine it with [release identity](/en/articles/agent-app-fixed-preview-release) to distinguish artifact rollback from business-state recovery.
