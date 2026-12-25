---
title: Deployment & Operations
description: Deployment, backend, durable jobs, external services and multimodal delivery for personal Agent applications.
---

# Deployment & Operations

If you are setting up a personal agent from scratch, take the hands-on path below. Database selection, background execution, release and recovery follow the same synthetic research brief: write it once, reopen it after an upgrade, and identify that original report on another machine. Read the other integrations as needed.

## Self-host a personal agent: from choosing a host to replacing one

| The problem you are solving | Where to start |
| --- | --- |
| Which first host is enough, and when should I add components? | [Choose a host and deploy with Compose, PostgreSQL and HTTPS](/en/articles/agent-app-compose-first-deployment) |
| The page works. What does it take to run background work safely? | [Detect the wrong database and missing migrations](/en/articles/agent-app-database-readiness) → [Schedule, claim and retry jobs](/en/articles/agent-app-durable-job-queue) |
| How do I know the release is the one I tested? | [Check staging, artifacts and production bindings](/en/articles/agent-app-fixed-preview-release) |
| What broke, and how can I recover the original report? | [Diagnose the failing connection](/en/articles/fundlix-operations-panorama#when-an-agent-server-is-unreachable-separate-console-ssh-git-and-application-failures) → [Recover the sample in isolation](/en/articles/agent-app-postgres-cold-restore) |

The exercises use synthetic data. They are not evidence that every step ran in a cloud environment or that Fundlix ships every external integration discussed below.

<ChapterCatalog category="application" />

[All articles](/en/catalog) · [Engineering practice](/en/engineering) · [Application and integration roadmap](https://github.com/hpoenixf/fundlix/blob/main/docs/plan/application-integration-roadmap.md)
