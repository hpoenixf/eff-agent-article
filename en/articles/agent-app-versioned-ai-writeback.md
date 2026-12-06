---
title: "Correct Model Output Can Still Be Stale: Versioned AI Writeback"
description: "Use a synthetic research note to design snapshot-bound conditional writeback, review states and concurrency between model calls and human edits."
readingBrief:
  takeaways:
    - "Output correctness and eligibility for adoption are different judgments."
    - "Freeze inputs and expected revisions before generation, then recheck in the commit transaction."
    - "Preserve human edits on conflict; do not automatically apply an old result to a new revision."
  appliesTo:
    - "Developers letting models generate summaries, translations, tags or other persistent business data."
  notFor:
    - "Model accuracy benchmarks or qualification of an existing automatic writeback feature."
---

# Correct Model Output Can Still Be Stale: Versioned AI Writeback

Imagine an English fund-research note in my personal research site. I ask a model to produce a Chinese summary of revision v3. During the wait, I edit the source to v4 and add a risk disclosure. The model's result may be entirely correct for v3 while losing current information if written into v4.

This is a teaching simulation, not an observed personal-project incident. Output shape, semantic correctness and current eligibility for adoption answer different questions.

## What must a model call bind?

| Frozen before generation | Rechecked at commit |
| --- | --- |
| Source identity and revision | Whether the source still matches the input |
| Target locale and fields | Whether the target remains editable |
| Expected summary revision | Whether a human has already committed a new version |
| Operator and permitted scope | Whether current authorization remains valid |

The model generates a candidate. Server validation checks fields, types and length; human review checks figures, risk statements and wording. A valid structure does not prove faithful content or permission to overwrite the target.

## Do not hold a database lock while waiting for a model

A model call can take a long time. Read a consistent snapshot in a short operation, release the connection, then call the external service. Open a short write transaction when the result returns. This is conceptual pseudocode, not an existing system interface:

```js
const snapshot = await readAuthorizedSnapshot(noteId)
const candidate = await generateSummary(snapshot.source)
validateShape(candidate)
const result = await transaction(async tx => {
  const latest = await tx.lockNote(noteId)
  await tx.assertCanEdit(latest)
  if (latest.sourceRevision !== snapshot.sourceRevision ||
      latest.summaryRevision !== snapshot.summaryRevision ||
      latest.summaryStatus === 'approved') {
    return { state: 'conflict' }
  }
  return tx.saveDraftAndEvent(candidate, snapshot.sourceRevision)
})
```

Both human and model writers must share the concurrency contract, such as a parent-record lock and revision checks or a CAS operation that atomically validates all relevant conditions. Locking only model writes is insufficient. Commit the summary, new revision and activity record in one transaction. Handle external notifications through durable delivery.

## When may results be adopted?

If source and target revisions are unchanged, save the candidate for review. An updated source, human edit, approved target or revoked permission prevents old output from overwriting current state. If a multilingual batch uses all-or-nothing semantics, one conflict rejects the batch. If using per-language commits, expose partial completion rather than claiming the whole batch succeeded.

Test with a paused fake model: freeze v3, commit v4 manually during the wait, then release the response. Expect conflict and preservation of previous summaries and human edits. Test a normal write with an unchanged source, concurrent generation, revocation and expired drafts.

## Beyond translation

Long research, human interaction and report enrichment can separate a candidate from current business state. Treat generation as producing a candidate and adoption as a conditional commit. The existing [research artifact and version article](/en/articles/agent-artifact-version-access-sharing) discusses saved results; this essay asks when a candidate is allowed to become one. Further application-side automated writes should extend existing report identities and authorization rather than add parallel storage. See the [application roadmap](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.md). No released automatic writeback feature is claimed here.
