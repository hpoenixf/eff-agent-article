---
title: "Who Updates the Software That Deploys Your Software?"
description: "A deployment program can be too old to admit its own replacement. A tabletop exercise separates selecting a version, loading it and switching an application, then asks when operations deserves its own repository."
date: 2026-12-22
readingBrief:
  takeaways:
    - "Keep separate version and rollback records for the application and the handoff program."
    - "Selecting a version leaves a further question about what the next handoff will actually load."
    - "Approval authority and write permissions matter more than directory size when deciding to split a repository."
  appliesTo:
    - "Small teams designing a maintenance channel that a host can pull from."
  notFor:
    - "An installation script or a report of a completed production rollout."
---

# Who Updates the Software That Deploys Your Software?

Imagine a staging candidate that failed evaluation. A fix is ready. The version number is unchanged and the archive digest is different. The deployment program follows an old rule against installing the same version twice. It dutifully refuses the new package.

That rule protected a useful property. Someone should not be able to slip a different file under a familiar version number. Now we want something more precise. Keep the failed record, approve one particular replacement and allow a fresh evaluation on staging alone. The program that needs to understand this new rule is the one refusing the package.

Could an application update solve that? Consider the execution order. The new code in the archive only gets to run after the old program lets it in.

## Write down both versions

Draw two boxes. The first holds application A, serving users today. The second holds R1, the program that will manage the next handoff. What follows is a tabletop exercise for designing acceptance tests. A, R1 and R2 are illustrative labels. The diagrams make no claim that a production machine has switched versions.

![Application A keeps serving on the top track. On the lower track only the selection for the next handoff moves from R1 to R2.](../../visuals/who-upgrades-the-deployment-receiver/en-1.svg)

An application rollback determines which version users reach next. A handoff rollback determines which program will judge the next deployment. A single button labeled “restore previous version” invites an operator asked to undo the last update to roll back a user-facing service by mistake.

There is a subtler distinction. R2 exists on disk, the configuration selects R2, and a process actually loaded R2 are three separate observations. For a program that starts only during a handoff, days may separate the last two.

## Give the maintenance channel a small job

Initial installation still needs a trusted administrative path. It establishes the host's environment, the identity it trusts and the exact programs it can replace. Routine requests can then be limited to inspection, selection of a reviewed version and restoration of the previous selection. There is no need to accept an arbitrary shell command.

Think of staging and production as envelopes addressed to different recipients. A signature should cover the environment, action, target content, request identity and validity window. A host also checks its own identity, local policy, prior handling of this request and any deployment in progress. A valid signature answers only part of the question.

![Two independent maintenance paths. A staging request routed to production should be rejected even when both belong to the same project.](../../visuals/who-upgrades-the-deployment-receiver/en-2.svg)

If production also trusts the staging signer, different queue names will not repair the mistake. Conversely, two environments can share code while accepting different authority and keeping independent records. Try a negative test in isolation. Give a valid staging sample to a simulated production verifier. It should refuse the sample before making any change.

## How to prove a switch

Start with a read. Record the current program digest, the previous recoverable selection and the running application. Next request R1 again. An unchanged result is useful. It establishes recognition of the current target. It exercises neither a switch nor recovery.

Only the third round needs a safe, reviewed R2 with a viable way back. Wait for the handoff to be idle, stage the files, verify their integrity, then switch the selection as one unit. Replacing two dependent files separately can leave a mixture of versions. Preparing a complete directory and atomically replacing a reference can avoid that intermediate selection. The [Linux rename manual](https://man7.org/linux/man-pages/man2/rename.2.html) also points out that open file descriptors remain unaffected.

![Preparing files, reading back a selection and observing a load require different evidence. Restore and read again on failure. Stop writes when the outcome is unknown.](../../visuals/who-upgrades-the-deployment-receiver/en-3.svg)

After reading back the selection, observe the next authorized handoff or perform an equivalent isolated loading check. Compare the digest actually read by the program. A file inspection can establish that the selection changed. Keep the loaded field open until the program runs. A production application switch just to fill in a cell would introduce an unrelated risk.

If readback fails, restore R1 and inspect the selection again. The restore command itself can encounter a power or disk failure. An operator needs to distinguish at least three outcomes.

| Evidence | Handoff note |
| --- | --- |
| R2 selected with no load record | Selected, awaiting execution evidence |
| Switch failed and readback shows R1 | Upgrade failed, previous selection restored |
| Read timed out with both versions on disk | Current selection unknown, pause further writes |

## Does Ops deserve another repository?

If the objective is a separate release cycle for the receiver, I would start with one operations repository. Keep its code, tests, version choices and upgrade records distinct. A team can release a new application without changing its handoff program. A fix to the program's admission rule need not send ten new application questions to a model.

Write access could change that decision. Suppose product developers can freely change production approval rules, but the organization requires independent oversight. Check whether branch protection, environment approval and deployment identities actually enforce that separation. If repository-wide write access is still too broad, a separate repository with different maintainers and access policy can help. Copying the same administrators and keys preserves much of the original risk.

A second project can also tip the balance. Its operators want a stable receiver version and should have no access to the first project's operational records. Extract the reusable verification and switching code, synthetic tests and a compatibility guide. Each project should retain its own authorization and history.

Try handing the system to another operator. What serves traffic now? What will handle the next deployment? Which object can we restore after the last failure? If the answer to all three is simply “the previous version,” improving the records will do more good than creating another repository.

[How to tell whether a host acted on a request](/en/articles/github-issue-start-service-receipt) · [Fundlix operations panorama](/en/articles/fundlix-operations-panorama)

The [application roadmap](https://github.com/hpoenixf/fundlix/blob/v2.0.8/docs/plan/application-integration-roadmap.md) covers future work. Check the release record for what shipped.

---

[Fundlix on GitHub](https://github.com/hpoenixf/fundlix) · If you found this useful, a star helps other readers find the project.
