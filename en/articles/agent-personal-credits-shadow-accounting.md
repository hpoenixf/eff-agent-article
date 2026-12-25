---
description: "Why do request counts, tokens and Credits disagree behind one report? Trace actual dispatches, SDK retries and missing usage through a non-enforcing Shadow ledger, separating known consumption from unknown coverage, deliverable associations, cost allocation and provider invoices."
readingBrief:
  takeaways:
    - "Request budgets limit further requests. Actual sends, tokens and Credits need separate records."
    - "Count Credits only from identified sends and reported usage. Unsplit retries and missing usage stay unknown, not zero."
    - "Shadow observes usage without blocking research. Costs linked to a report are not its total cost."
  appliesTo:
    - "Building an agent usage view that accounts for retries and missing usage."
  notFor:
    - "Implementing payments, enforced credit limits or complete billing reconciled with provider invoices."
---
# How Much Did an Agent Really Consume? Requests, Tokens, and Credits Are Different Facts

The user sees a completed research report. Behind it, the agent may have made several model calls, dispatched tools, retried a request, and encountered a stream that ended without complete usage data. After the page says “Success,” can the system reliably answer how much the report consumed?

A real system has at least three ledgers that are often mistaken for one: **Run budget** constrains how much work remains, **physical model attempts** record actual dispatches and observable tokens, and **personal Credits** represent known usage under an internal allocation rule. They are related, but one cannot fill the missing facts in another.

The earlier private research Agent introduced a P0 **Shadow Credits** usage view in October 2026 to explore noninterfering accounting; it is not a current public Fundlix account-billing feature. Shadow means observing without denying existing research. The immediate objective is correct identity, honest unknowns, and reproducible accounting—not payments, customer billing, or a new quota gate.

## 1. Three Numbers Answer Three Questions

| Concept | What it actually means | Common mistaken inference |
| --- | --- | --- |
| Run request budget | Admissions and stage usage allowed for one Run | Treating admitted requests as token counts |
| Physical model attempt | A real model dispatch and its observable SDK usage | Treating a logical request or Langfuse span as one physical send |
| Personal Credits | Known internal usage under a frozen monthly tariff and account binding | Treating internal points as a provider invoice or currency |

One logical model request may produce multiple physical attempts after SDK retries. A final aggregated SDK usage response cannot necessarily be split reliably among them. Counting only the final successful result can omit failed sends or assign fabricated precise costs to retries.

Original Run budget therefore remains with Resource/Recovery. Personal Credits passively consumes proven identities of admitted requests and physical attempts. A number appearing on the usage page does not authorize additional research; Shadow does not reject a call merely because observed usage exceeds a planned allowance.

## 2. Prove Whose Attempt It Was Before Pricing It

Accounting needs a path back to a trusted account, original Run, original request debit, and actual physical dispatch receipt. The key distinction is that **reservation for a logical request and evidence of a real send have different identities**.

```mermaid
graph TD
AuthenticatedAccount --> OriginalRun
OriginalRun --> RequestAdmission
RequestAdmission --> PhysicalDispatch
PhysicalDispatch --> AttemptReceipt
AttemptReceipt --> UsageObservation
UsageObservation --> FrozenTariff
FrozenTariff --> KnownCredits
UsageObservation --> UnknownCoverage
KnownCredits --> PersonalUsageView
UnknownCoverage --> PersonalUsageView
```

Only a callback at the physical gateway dispatch seam can mint the corresponding receipt. Reading an old call during recovery, expanding a diagnostic record, or fetching a history view does not create a new physical attempt. Proven retries get separate identities. Where the SDK cannot establish how its cumulative observation maps to individual attempts, the correct result is incomplete coverage—not a made-up sequence number.

Account identity is similarly non-negotiable. A browser-provided `userId` cannot select whose Credits to view. The self-view derives owner scope from a verified session and does not accept an arbitrary owner filter. Logout, account disablement, session changes, and cross-account requests must not expose the previous user's totals.

## 3. Known Usage and Unknown Are Both Results

The Shadow ledger applies an internally versioned tariff to normalized input and output tokens actually reported by the SDK. Supplier-specific prices, cache discounts, and hidden usage that was never reported cannot be invented by the UI.

The following is a **synthetic accounting example**, not a real invoice and not a provider rate:

```json
{
  "period": "2026-10",
  "accountScope": "current-authenticated-user",
  "mode": "shadow",
  "knownCredits": "4.000",
  "observedAttempts": 1,
  "coverage": "partial",
  "unknownReasons": ["unreported-retry"],
  "wouldDeny": false
}
```

`knownCredits` describes only the observed, attributed portion. `coverage=partial` indicates the existence of unobserved work. Credits use decimal strings so that browser floating-point rounding cannot alter large or precise values. If the diagnostic store is unavailable, the page must report unavailable—not a zero bill.

Three branches are especially easy to miscount: the network send occurs but complete usage is missing; one cumulative SDK usage record spans retries and cannot be safely divided; or the process crashes after sending but before passive observation is durably saved. None proves a free call, and none should prevent the original research delivery merely because the cost is unknown.

## 4. Shadow and Enforced Quotas Are Intentionally Separate Phases

At this stage, an authorized local operator can set a monthly allowance revision for an existing verified account. Repeating the exact same operation identity returns the original revision; conflicting parameters are rejected. The user can see their own period, known Credits, tokens, and coverage gaps in the original account settings. There is no public top-up API, subscription, payment flow, or general admin console.

If known usage exceeds the configured allowance, the system may compute a **wouldDeny** simulation. It does not change Run resource budgets, Provider capacity admission, model sending, scheduled-Task budgets, or Publication. A broken observation store likewise cannot become a new research gate. Noninterference is the entire point of the Shadow stage: inspect the actual production seam before assuming a hard quota is complete enough to enforce.

Any future enforced Credit admission requires independently designed atomic reservation, unknown-attempt holds, recovery reconciliation, and supported-route coverage. Merely turning `wouldDeny` into an actual denial would not establish reliable billing.

## 5. Deliverables can now be associated with original requests; full attribution remains separate

Users may ask what one weekly report cost, not merely how much their account used this month. As of October 31, 2026, the cost reader can associate a currently settled publication revision with its original Main request and observed physical attempts after confirmation by the original publication module. Files use original artifact identity and export receipts rather than temporary display names or nearby timestamps.

This advances association, not exclusive allocation. A request may serve multiple outputs, views remain non-additive, and shared costs remain unallocated. Complete report cost and the provider invoice remain unknown. Nor does this establish actual adoption of Child findings in the final report.

A controlled readback also confirmed that saved delivery remained independently readable when cost observation failed. These are delivery-cost changes, not an expansion of personal Shadow Credits qualification, payment, or hard quotas. [What Does an Agent-Generated Report Actually Cost?](#what-does-an-agent-generated-report-actually-cost) separates association, allocation, and reconciliation.

<span id="what-does-an-agent-generated-report-actually-cost"></span>
<span id="_1-which-ledger-are-we-discussing"></span>
<span id="_2-one-investigation-two-artifacts-and-double-counting"></span>
<span id="_3-we-implemented-association-before-allocation"></span>
<span id="_4-unknown-is-not-zero-and-reported-zero-is-not-zero-total-cost"></span>
<span id="_5-a-broken-cost-observer-must-not-break-an-already-saved-report"></span>
<span id="_6-when-can-we-claim-that-a-report-became-cheaper"></span>
<span id="_7-why-a-research-evidence-copy-still-cannot-establish-a-report-s-total-cost"></span>
<span id="conclusion-establish-identity-and-basis-before-insisting-on-a-total"></span>
<span id="_7-why-an-e04-evidence-copy-still-cannot-establish-a-report-s-total-cost"></span>
<span id="7-why-an-e04-evidence-copy-still-cannot-establish-a-reports-total-cost"></span>

## A report and chart sharing one request do not each incur a second charge

A synthetic example separates four ledgers. A Run budget controls remaining work; physical attempts record what was actually sent; personal Credits are an internal convention; deliverable attribution asks what belongs to a product. Suppose attempt A has a $0.01 known estimate, B $0.04, and C unknown. A/B serve both a report and a chart. Each associated view may show $0.05, but adding them as $0.10 is false. Without a predetermined allocation rule the shared amount is unallocated and exclusive report cost stays unknown. Historical private `viewsAreAdditive=false` and `sharedCostAllocation=unallocated` illustrate this principle; they are not current public wire fields.

Formal v2.2.2 public [task-cost](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/evaluation/task-cost.mts) is an offline check of physical attempts in one Run: identical ordinals count once, conflicting records reject; actual billed receipts override rate estimates; missing usage/cache evidence or unknown/timeout settlement stays unknown. Known currencies separately total `billedMicros` and `estimatedMicros`; cached inputs are a subset of input. Estimate rounding occurs once per attempt, and currencies are not added. The fixed [tests](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/task-cost.test.mjs) separate bills from estimates, and a paired comparison needs the same candidate, question/rubric digests and denominator, not merely cheaper successful cases.

The earlier controlled noninterference example—cost observation failure leaving original delivery readable—is a useful design; it must never leak unauthorized report existence. Final invoices, internal Credits and complete causal report attribution remain different capabilities. The [fixed historical article](https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/en/articles/agent-report-cost-attribution.md) preserves the sharing diagram, earlier fields and verification limits.

<span id="implementation-and-verification-limits"></span>

## Historical Shadow Implementation and Verification Limits

In the then-private system, as of **October 24, 2026**, monthly allowance revisions, Shadow physical-attempt observations, a self-scoped API, and the original account settings view have been integrated into its main branch. The two-user authenticated browser path has independent evidence; selected gateway, account, and request seams have targeted engineering verification. Real Scheduler/Task PostgreSQL noninterference and whole-change formal close remain open. Scoped passes are not complete billing qualification.

This phase has no payments, automatic charging, authentic provider invoices, or comprehensive coverage of every model, embedding route, and semantic Memory call. We do not claim token savings, lower costs, or a reconciled production bill.

We chose to preserve unknown because **an honest, recoverable partial usage record is more useful than a complete-looking zero invoice**. Long-running agents can gradually gain a trustworthy resource view only when “how much work is allowed,” “what was actually dispatched,” and “what can be reliably accounted for” remain distinct.

## Further Reading

[Run budget and constraint governance](https://hpoenixf.com/fundlix-article/en/articles/agent-runtime-constraint-governance-v2) explains research admissions and finalization protection. [Langfuse and trustworthy observability](https://hpoenixf.com/fundlix-article/en/articles/025-agent-langfuse-from-trace-to-trustworthy-observability) distinguishes physical attempts from visible traces. This essay uses the historical Shadow ledger and current public task-cost to distinguish accounting scopes rather than repeating those subjects.

More engineering notes are collected at [Fundlix Engineering Notes](https://github.com/hpoenixf/fundlix-article). Star the public collection if it helps.
