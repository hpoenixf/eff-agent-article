---
title: "Why a Research Report Must Become an Asset Before an Agent Can Reuse It"
description: "Fundlix research materials: logical identity, extraction interpretations, registry revisions, frozen source manifests and historic reports; two synthetic fee sheets illustrate failed replacement, concurrency, removal and recovery."
readingBrief:
  takeaways:
    - "A material name, original bytes, extraction interpretation, registry revision and frozen task manifest describe different facts."
    - "Import the candidate first, then compete to publish a new revision; failures must not destroy the usable prior version."
    - "Removal stops new selections without rewriting an admitted task's bound evidence; source identity is not proof of actual reading or financial conclusions."
  appliesTo:
    - "Registering local text or PDFs in a project, replacing materials, concurrent updates and reopening a prior report."
  notFor:
    - "Permanent arbitrary-file retention, multi-tenant attachment acquisition, automatic OCR or certification of investment conclusions."
---

# Why a Research Report Must Become an Asset Before an Agent Can Reuse It

> **Fundlix v2.2.2 public module · Research Materials:** logical IDs, versions, content and manifests constrain the registry. Replacement and removal do not rewrite original task bindings; concurrent changes based on one old revision admit a single winner. [Pinned code](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/research-project/materials.mts) · [Corresponding tests](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/research-materials.test.mjs). This is a reading of released code and existing tests, not a fresh live-model or production acceptance run.

Last week, a research assistant read a synthetic fee sheet stating 0.30%. Today a replacement says 0.25%. Which version should a new question use, and can the earlier report still explain its original conclusion?

Updating material selects a new basis for subsequent research; it does not rewrite yesterday's frozen facts. Follow that single synthetic example through the public module.

## 1. A file, a research asset, and a piece of evidence are different things

| Object | Question it answers | What remains unproven |
| --- | --- | --- |
| Original bytes | What file content was acquired? | The whole document was read |
| contentKey | Do file type, original content and extraction interpretation identify the same material? | Different financial conventions are comparable |
| Material ID and version | Which revision of the logical material has been registered? | A particular task adopted the newest version |
| revision | Which prior registry state may this mutation replace? | An old operation can overwrite newer state |
| manifestSha256 | Which source inventory was explicitly frozen for this task? | The model examined every page |
| Original report and evidence | What result and sources did the original task preserve? | A historical conclusion still holds today |

A filename is not the whole identity. Identical content under different filenames can be idempotent; two distinct extraction interpretations of the same PDF cannot be treated as interchangeable based on raw bytes alone. Registry operations belong to a particular project; knowing a local project identifier is not authority to access arbitrary accounts.

~~~mermaid
flowchart LR
 A["Local text or PDF bytes"] --> B["Source and extraction interpretation"]
 B --> C["Logical material ID + version"]
 C --> D["Frozen manifest"]
 D --> E["Original task definition"]
 E --> F["Report and actually inspected evidence"]
 C --> G["New registry revision"]
 G --> H["Subsequent independent task"]
~~~

## 2. Why use one acquisition seam instead of many model file tools?

Public Research Materials focuses on already acquired local sources that pass the project import path. The system or user establishes those sources; the model uses bounded lookup, reading and report-saving capabilities. Model-generated file paths cannot expand the permitted space.

An earlier private research system unified business-MCP attachments, DOCX/XLSX/HTML extraction and temporary Run evidence at a Host boundary. That was a different implementation. Its formats, credential-bearing downloads and long-term Workspace must not be presented as current public Fundlix features. The [fixed earlier edition and figures](https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/en/articles/agent-research-assets-identity-version-lifecycle.md) preserve those historical acquisition and cross-Run design discussions.

## 3. Version changes: why a failed V2 must not destroy a usable V1

Deleting V1 before parsing V2 loses a valid basis when the new file is malformed, cancelled or involved in a competing replacement.

The public module imports candidate sources first, and publishes the next registry state only against its expected revision. When two processes both read revision 1, only one change may become revision 2; the other receives `MATERIAL_CONFLICT`. The existing tests cover actual processes competing, a cancelled import and an empty file. A retry of the current content can be idempotent, while silently treating previously replaced content as a newer rollback is rejected.

~~~mermaid
flowchart TD
 A["Committed V1 · revision 1"] --> B["Import candidate V2 completely"]
 B --> C{"Valid candidate?"}
 C -- "No" --> D["Keep V1"]
 C -- "Yes" --> E{"Still expected revision 1?"}
 E -- "No" --> F["Report conflict"]
 E -- "Yes" --> G["Commit revision 2 / V2"]
 G --> H["V1 remains explainable by its frozen basis"]
~~~

## 4. Acquiring bytes is not the same as examining an entire document

Obtaining original bytes, making an extraction, reading selected passages, and reaching an investment conclusion require separate evidence. The public PDF test inspects a three-page extraction snapshot and source identities; it does not certify arbitrary scanned-page OCR or prove the model read a full PDF.

If a task actually returned only page eight, its answer can discuss the provisions on that page but not claim that no other conditions appear elsewhere. A fixed manifest identifies the source version; any financial claim still needs read locations, validity dates, units and the actual source.

## 5. Workspace number one: evidence available to a single Run

An earlier private design used Evidence Workspace for a bounded evidence view belonging to a particular Run. The public project's concrete contract is simpler: the original task definition freezes its selected `sourceManifestSha256`. A later material replacement does not modify that binding.

An [existing release test](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/research-materials.test.mjs) freezes a historical manifest, replaces and removes the registered material, even removes the registry directory; the original task still generates a fixture-based report from its fixed project source snapshot, with the earlier source document in the report. That does not prove permanent production retention or automatically authorize the same historical source in another task.

## 6. Workspace number two: a long-term research goal across Runs

A public Project can organize tasks. A new task may select a different manifest from currently available sources. The historical private Research Workspace's goal revisions, cross-Run progress checkpoints and temporary MCP file-reuse rules are not automatically public Fundlix commitments.

Removing material is explicit: the active registry list no longer displays it, and even a new selection of an older version returns `MATERIAL_REMOVED`. A previously admitted task retains its frozen basis. There is no conflict: stop future selection without rewriting an existing research record; permission withdrawal, actual file retention and deletion have separate contracts.

## 7. Why this still cannot certify an investment conclusion

Synthetic fee sheets with 0.30% and 0.25% demonstrate changing material content. They cannot prove a real product changed its price, that both figures use the same calculation convention, or that anyone should buy it. Materials identify sources; reading, retrieval, calculation, time and research claims need their own evidence.

## 8. What has actually been implemented?

The released material registry accepts up to 64 material IDs, 32 versions per material, 256 registry generations and a 512 KiB state record. The module rejects further changes at the boundary rather than silently deleting older dependencies. A missing snapshot does not become a blank registry: explicit recovery uses verifiable prepared or committed bytes. Existing tests also cover terminating a process after publication of a native seal link, recognizing a legitimate concurrent commit as conflict rather than corruption, and rejecting links not owned by this publication operation.

To inspect reproducible behavior, read the [pinned CLI test](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/research-materials-cli.test.mjs) and [pinned interleaving/interruption tests](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/research-materials-interleaving.test.mjs). The fee-sheet exercise from the earlier public tutorial retains its actual older commands and fixed evidence; old model scores do not become the current release's pass rate.

<span id="after-the-source-changes-let-the-agent-use-the-new-version-without-losing-the-evidence-behind-old-reports"></span>
<span id="_1-separate-research-material-from-the-task"></span>
<span id="_2-select-version-1-for-last-week-s-task"></span>
<span id="_3-update-the-material-then-submit-a-new-task"></span>
<span id="_4-read-back-both-tasks-not-just-the-latest-version"></span>
<span id="in-the-workspace-choosing-sources-is-not-starting-research"></span>
<span id="take-this-habit-with-you-updating-does-not-rewrite-history"></span>

## A zero-model version exercise: check history when 0.30% becomes 0.25%

Use two entirely synthetic fee sheets with the same logical name: version one states 0.30%, version two 0.25%. Register version one as `fee-sheet`; explicitly select version one, capture manifest M1, and submit `fee-last-week`. Replace with expected revision 1, select version two, capture M2 and submit `fee-this-week`. Each Run's `sourceManifestSha256` must match its own manifest and M1≠M2. The two submitted Runs are `ready` with zero model/tool usage; that proves binding, not report generation. Trying to remove the material with stale revision 1 must return `MATERIAL_CONFLICT` rather than remove current revision 2.

The [fixed historical edition](https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/en/articles/open-etf-agent-material-version-workshop.md) retains complete terminal commands, synthetic inputs and the pinned v0.33 zero-model exercise. Current public test references are the [material CLI](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/research-materials-cli.test.mjs) and [interleaving/interruption tests](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/research-materials-interleaving.test.mjs). Freezing, approval and execution remain independent. The v1.3.4 workspace preflight was a bounded earlier path; freezing is not model authorization.

## Conclusion

Reliable reuse across research tasks starts by identifying a source, its version, revision and frozen binding. Decide which material is valid before selecting it for a task; today's update does not erase the identity of yesterday's report.

Continue with [From the First Question to Reopening: a Research Run with Fundlix](open-etf-agent-verify-and-reopen-research.md) to connect source selection to actual answers, historical readback and delivery.

<LearningPathNav />

Further reading: [PDF from text to evidence](024-agent-pdf-from-text-to-evidence.md) · [Bring your own documents to an Agent](open-etf-agent-research-project-workshop.md) · [Tool results outside the model context](tool-results-outside-model-context.md).
