---
title: "A Stranger Opens a Pull Request. Is Your Project Really Open Yet?"
description: "Follow an outside contribution through assignment, CI approval and merge. See when a new commit invalidates permission, how to replenish tasks and where to let visitors try the product."
date: 2026-12-19
readingBrief:
  takeaways:
    - "A starter task needs a result someone can see, a sample that runs offline, and a concrete case that must not pass."
    - "A comment, an assignment, permission to run CI, and a merge are different decisions. Automate only the part you can verify."
    - "After a merge, replace the opportunity at the same difficulty. Check that contributors can submit and users can try the product separately."
  appliesTo:
    - "Small open-source projects with outside PRs that want less duplicated work, less waiting, and an easier first try."
  notFor:
    - "Estimating product adoption, retention, or trial success from pull requests, forks, or stars."
---

# A Stranger Opens a Pull Request. Is Your Project Really Open Yet?

Someone is willing to improve your documentation. How do they know they can start now?

[One Fundlix starter issue](https://github.com/hpoenixf/fundlix/issues/409) asked for a short walkthrough. Run the bundled MCP example without an API key, take the report path and receipt from its output, and use Node to check the SHA-256 of `report.md`. A stranger could verify that on their own computer. The uncertainty was on GitHub: another person had left a comment. Had they asked a question, claimed the work, or already opened a pull request?

Manual confirmation was a reasonable starting point. When there are few issues, a maintainer can glance at the thread and tell who is working on it and what scope they agreed to. But if the rule lives in a maintainer's head and scattered comments, contributors have to guess. We made it easier to tell who can start, while keeping the decisions that need a maintainer in their hands.

## Give people a task with a finish line

The documentation task had a visible finish line. The commands should run as written, the output should show `match: true`, and the reader should understand that a matching hash demonstrates byte integrity, not the correctness of the report's claims. There is no model to connect, no database to install, and no need to test with your own holdings. The [merged documentation PR](https://github.com/hpoenixf/fundlix/pull/463) put that verification in the public guide.

A [run-summary issue](https://github.com/hpoenixf/fundlix/issues/388) asked for a product change. A reader who has already run a sample wants to know whether the run ended, whether a file was saved, and how many tool records there are, without paging through the timeline. The most helpful test was a case where the obvious shortcut would lie: a child task finished, but the parent run never recorded its outcome. The summary needs to show that the root outcome is missing, not promote the child's success to the whole run.

Both are easier to hand off than “improve the docs” or “make the CLI better.” They may not be simpler, but strangers can agree on what finished looks like. When I write a starter issue, I begin with **who gets what, which sample they can use, and which input must be rejected or reported honestly**. Then I name the files. “AI-friendly” describes clear scope and runnable verification, not the identity of the contributor.

## Claim quickly; don't guess your way to a merge

[Apache Kafka's contributor guide](https://cwiki.apache.org/confluence/spaces/KAFKA/pages/59689925/Contributing%2BCode%2BChanges) records ownership in Jira and tells contributors to check for linked pull requests first. The [Kubernetes first-contribution guide](https://www.kubernetes.dev/docs/guide/first-contribution/#issue-assignment-in-github) lets people use `/assign` in the comments, but records the result in GitHub's Assignees field. Both give everyone a shared place to check who is working on an issue.

Fundlix uses a standalone `/claim` comment as a request. The [claim rules](https://github.com/hpoenixf/fundlix/pull/462) auto-confirm only unambiguous requests: the issue is eligible and unassigned, there's no visible conflict or linked PR, and the necessary lookups are complete. On a newcomer-priority issue, the workflow also needs to verify that the account has no merged PR in this repository. Incomplete lookups, evidence of work in progress, or a discussion already coordinated by a maintainer go to manual handling. Automation reads back the Assignees field before it replies that the contributor can start. Old comments do not become new claims.

A claim answers “who is taking this issue?” After a pull request arrives from a fork, any requirement for maintainer approval to run CI answers a different question: “may this version of the code start running on a runner?” It tells you nothing yet about the test results. [GitHub documents that approval](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/approve-runs-from-forks). In this case, one check on the [docs PR](https://github.com/hpoenixf/fundlix/pull/463) and two on the [usage-receipt example PR](https://github.com/hpoenixf/fundlix/pull/464) were awaiting approval. The maintainer reviewed the diffs and what the tests covered, approved the runs individually, and then saw the [docs check](https://github.com/hpoenixf/fundlix/actions/runs/50342343857) and the usage example’s [Verify](https://github.com/hpoenixf/fundlix/actions/runs/50394690051) and [Compose](https://github.com/hpoenixf/fundlix/actions/runs/50394690122) checks complete. Both PRs eventually merged. Local verification, permission to run CI, and merging each have their own place on the timeline.

## I said “run it.” Then another commit arrived.

Suppose I review a document and two tests and approve one CI run. While I get a glass of water, the contributor pushes again. Same PR number, different test script. A bot that remembers only “PR approved” has just extended my decision to code I never read.

[Eval #115](https://github.com/hpoenixf/fundlix-eval/pull/115) was a real, merged outside contribution explaining how two evaluation paths handle failure reasons, with regression tests. The extra push above is hypothetical. Even a docs title calls for checking what will execute, including test scripts and the [workflow changes GitHub highlights](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/approve-runs-from-forks).

Two jobs can be delegated separately.

**Identify the contribution.** In [Fundlix #609](https://github.com/hpoenixf/fundlix/pull/609), GitHub blocked an event before any job started. A zero-permission workflow now signals without checking out code. A default-branch listener checks GitHub metadata and stops on stale, repeated or ambiguous events. It downloads no upstream artifacts and leaves `pull_request_target` disabled. The 31 offline checks with #603 cover event filtering.

**Narrow the permission to run.** [Eval #107](https://github.com/hpoenixf/fundlix-eval/pull/107) binds one maintainer confirmation to a repository, PR, head SHA, Package workflow and original run ID. Three changes expose accidental extensions of authority.

| What happens after confirmation | Executor response |
| --- | --- |
| A new commit, a different run or an expired confirmation | Recheck immediately before writing and reject the stale grant. |
| A duplicate request or a timeout on the first call | Reserve once. Check the original run when the outcome is unknown. Never retry blindly. |
| The approval endpoint returns 201 | Record approval and fetch CI results for that commit separately. Merge rules still apply. |

Seven offline tests passed. A dedicated GitHub App, persistent approval ledger and live write still require verification. Earlier manual approvals and the merge of #115 cannot establish that a bot approved a run. If this moves into Agent Engineering Suite, start acceptance testing with that glass of water.

## Put one task back, not ten cards on the board

When the [run-summary PR](https://github.com/hpoenixf/fundlix/pull/469) merged, GitHub closed its issue. The contributor had received a claim confirmation, and the PR pointed back with `Closes #388`. The replenishment automation received the close event, checked that the original issue was closed and that a feature slot was empty, and then opened the [replacement issue](https://github.com/hpoenixf/fundlix/issues/473). It asks for something else: compare two commutes, keeping monthly time and out-of-pocket cost separate. If one commute is cheaper but slower, show the trade-off rather than assuming a price for someone's time. The subject changed, but the difficulty didn't: both tasks implement behavior that can be verified with public synthetic data.

After that replenishment, the public pool held **9 easy tasks, 12 intermediate tasks, and 9 feature tasks**, counting small documentation tasks as easy. The GitHub claim workflow routes requests. A separate automation handles replenishment after the close event. The quota is there so that the next contributor who wants a real feature can still find one without duplicating work in progress. If the only way to hit it is to publish ten formatting chores, I'd leave a slot open.

## People who contribute and people who try the product

The contribution path is for people willing to change the project. Other readers don't want to clone anything. They want to know whether the product is worth trying at all.

We gave them a [no-install example](https://hpoenixf.com/fundlix/try/#ivv-total-expenses). In the [IVV summary prospectus dated July 31, 2026](https://www.sec.gov/Archives/edgar/data/1100663/000119312526327930/d113852d497k.htm), the management fee and total annual fund operating expenses happen to have the same value: **0.03%**. The [static example](https://github.com/hpoenixf/fundlix/pull/415) asks the reader to do more than see the right number. Follow the link and you land on the total row, can confirm the filing date, and can open the original SEC disclosure. The product site answers “what can I try?” The technical site explains how the verifiable behavior works. A reader doesn't need to finish an architecture article to decide whether the product deserves another look.

Here's what we can say today: an outside contributor added a feature that reached the default branch, and someone who doesn't install the software can open an example that points to its source. Both are more specific than a star count, but neither tells us how many people came back. A small next step is to ask five first-time visitors to try the exhibit. See how many can find the fee, date, and original table within 30 seconds on their own, and ask what made them pause. If they can't get there, fix that entrance before writing another project introduction.

If you maintain a small repository, you can start without a bot. Pick one real, bounded task and give it an offline check someone can copy. Then go through your project twice as a stranger: once to claim a task and send a PR, and once to try the product without reading the source. Fix the first step you find yourself having to explain.

## Further reading

- [Do the open-source examples actually run?](./agent-article-code-evidence-contract.md)
- [Four hands-on exercises without a model key](./open-etf-agent-four-offline-cli-workshops.md)
- [Fundlix source and contribution guide](https://github.com/hpoenixf/fundlix). If this case was useful, feel free to follow the project.
