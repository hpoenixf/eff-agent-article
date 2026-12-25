---
title: "Fixed Preview and Production Releases: Prove Which Version Is Actually Running"
description: "Build a release receipt for stable staging: verify artifact, environment, and user outcome separately, and distinguish rebuilds, promotion, rollback, and migrations."
readingBrief:
  takeaways:
    - "A stable hostname is an entry point, not proof of a particular commit."
    - "Promoting Preview and promoting an already built Production deployment can be different workflows."
    - "Rolling back code does not roll back databases or external effects."
  appliesTo:
    - "Developers maintaining staging and production for personal AI applications."
  notFor:
    - "Executed Vercel configuration changes or unverified zero-downtime guarantees."
---

# Fixed Preview and Production Releases: Prove Which Version Is Actually Running

Suppose my research site has a stable preview hostname. I push two changes, open preview and sign in. Am I looking at the first successful build, the second candidate, or an older deployment still bound to the hostname? An accessible page is not acceptance.

## Three independently checkable identities

| Identity | Evidence |
| --- | --- |
| Source | Full Git SHA and build inputs |
| Artifact or deployment | Immutable archive hash, image digest or platform deployment ID |
| Runtime environment | Actual database, identity issuer, background switches and hostname binding |

On a Linux host, staging and production can use one immutable artifact with separate environment bindings. Unpack candidates into new directories rather than overwriting the active path. Obtain digests from controlled CI, not merely a text file downloaded beside the archive.

### The same artifact can run in the wrong environment

Suppose synthetic candidate A passed in staging. Candidate B built successfully too, but applies a new migration. The staging URL has just moved to B, and its report still opens. “Staging passed” is not enough to tell a release operator whether A or B was tested, let alone whether A can run against B's schema. Create the receipt during the check, not after cutover from a rough memory of commit order.

A minimal receipt draws evidence from different observers. Do not count a configuration echo as independent verification:

- **Build:** the digest obtainable from the controlled artifact store and the source revision used when building.
- **Binding:** the actual deployment identity read from the gateway or platform, plus the expected database fingerprint checked with the application's limited role.
- **User outcome:** a known synthetic report ID and expected content for each environment. Note explicitly when no real external inbox was tested.
- **Change:** whether the migration supports both binaries and whether web and workers can be cut over separately.

On Linux, keep versioned directories and check the artifact digest. Bring up and check the new process before moving traffic; swapping a symlink does not change an already running process. After the switch, check the process's artifact and read the report at the real entry point. A floating image tag cannot stand in for the digest either. A small installation does not need a platform to answer what it actually tested.

## A stable Vercel hostname is not a pinned commit

[Vercel Environments](https://vercel.com/docs/deployments/environments) documents separate configuration for Preview, Production and Custom Environments on supported plans. Select a fixed preview branch or configure a supported staging environment and hostname, keeping databases, identity and notification targets isolated.

In an authorized linked test project, start with read-only commands:

```sh
vercel list --status READY
# Replace with the actual authorized candidate deployment URL:
vercel inspect <deployment-url>
```

Replace the placeholder with the actual candidate. Inspect target environment, source and deployment ID, then read back the fixed hostname binding. For manual builds, record a unique release identity and resolve its actual deployment rather than guessing by list order. Git write permission and Vercel Git integration access are separate.

Do not describe Preview testing as necessarily promoting identical bytes. [Vercel deployment promotion](https://vercel.com/docs/deployments/promoting-a-deployment) distinguishes preview promotion, which can rebuild with production configuration, promotion of an already staged production build without rebuilding, and rollback of an existing production deployment. Choose the supported workflow and record actual artifacts and environments. Keep real customers and private data out of candidate testing.

## Acceptance records must identify the running deployment

| Check | Evidence |
| --- | --- |
| Build | Full SHA, artifact digest or deployment ID |
| Environment | Database identity, required migrations, controlled configuration identity |
| Web | Actual hostname, authentication and report readback |
| Worker | Claim, result commit and schedule state in the same environment |
| External messages | Controlled test destinations and channel receipts |

Keep the last healthy deployment's compatibility conditions. Code rollback does not undo database migrations, external messages or model calls. Incompatible schema changes require a compatible migration, roll-forward or separate data recovery strategy.

### When rollback is not one button

An additive nullable column that old code ignores and new code can use with old rows may allow you to expand the schema first, deploy the new artifact, and retain application rollback. Deleting a column, rewriting data irreversibly, or handing a new job format to an old worker can make a rolled-back process look healthy while its user paths fail. Check compatibility before choosing binary rollback, a fix forward, or an isolated [data restore](/en/articles/agent-app-postgres-cold-restore). Changing the entry point will not unsend a notification.

This is a release design, not a claim of actual Vercel configuration changes or cloud deployment. See [minimal deployment and recovery](/en/articles/agent-app-compose-first-deployment#deploying-a-personal-ai-agent-without-building-a-platform), [database readiness](/en/articles/agent-app-database-readiness), and the [Fundlix application roadmap](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.md).
