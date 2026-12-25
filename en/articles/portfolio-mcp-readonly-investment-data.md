---
description: "Use Fundlix's public portfolio ledger to turn selected local holdings into dated, reviewed, immutable facts. Keep the ledger, hypothetical calculations, authorization, and trades separate."
readingBrief:
  takeaways:
    - "Preflight creates a draft; review and confirmation commit a version. Repeated confirmation cannot add a second set of holdings."
    - "Known values, missing NAV, coverage and holding dates determine what can be computed. Unknown is not zero."
    - "A model can read only its authorized scope; scenarios neither change the account nor prove a trade."
  appliesTo:
    - "Engineers designing personal portfolio ledgers, import, history reconciliation and read-only research."
  notFor:
    - "Broker synchronization, actual account operation, trading, optimal allocation or a hosted multi-tenant support claim."
---

<span id="bringing-personal-holdings-into-an-agent-designing-a-read-only-financial-mcp"></span>

# Bringing Personal Holdings into an Agent: A Verifiable Ledger for Read-Only Research

> **Fundlix v2.2.2 public module · Owner Portfolio:** The current public focus is a local-input portfolio ledger: preflight, reviewed confirmation, concurrent deduplication, immutable revisions and dated queries. It is not the historical private financial MCP, broker synchronization or hosted account holdings page. Examples are synthetic. [Fixed source](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/portfolio-ledger/cli.mjs) · [Related test](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/portfolio-ledger-cli.test.mjs). These are source and test references, not a new run or production acceptance claim.

Suppose your January holdings statement totals 2,200 yuan. February has new share data but a missing NAV for one fund. You want the agent to explain what changed, not replace the whole history with the latest incomplete set of numbers. Giving facts their own identity is more reliable than handing the agent an unrestricted account tool.

This article starts with the formal public local portfolio ledger and the repository's **synthetic 2030-01-31 fixture**: not a person's account. The previous title concerned a read-only financial MCP, a different early design. Its [fixed historical edition](https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/en/articles/portfolio-mcp-readonly-investment-data.md) preserves the original text and diagram; that older private structure is not the public interface.


<span id="_1-before-the-tools-establish-account-facts-that-can-be-explained"></span>

## 1. Establish ledger facts before asking the model to infer holdings

`portfolio-import@1` keeps the holding date, currency, completeness, shares, NAV date and value provenance together. Currency amounts use integer cents and shares/NAV use decimal strings. Two funds with similar names need exact fund codes and account-row identity; a fund held in two accounts remains two original rows.

The [synthetic January fixture](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/fixtures/portfolio-ledger/january.json) declares 220,000 cents across two accounts. The original [CLI lifecycle test](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/portfolio-ledger-cli.test.mjs) queries by date after confirmation and checks that the known total is 2,200.00 yuan. This is a fixed test expectation, not actual account data or a new model run.

| Object | What it establishes | What it cannot establish |
| --- | --- | --- |
| Original input | What the selected file declares | Bank/broker data is necessarily accurate |
| Preflight draft | Normalized data, input hash and anomalies | Current ledger changed |
| Reviewed, confirmed version | That data entered the local ledger | Trading occurred or the values are current today |
| Derived query | Result within an authorized scope and date | The model may write or trade |


<span id="_2-when-the-user-asks-for-an-overview-give-them-an-actual-overview"></span>

## 2. Do not collapse three import actions into one

```mermaid
flowchart TD
  A[Local input and origin] --> B[Preflight: draft/hash/anomalies]
  B --> C[User checks and reviews]
  C --> D[Confirm: ledger version]
  D --> E[Dated or versioned query]
  D --> F[Bounded scenario calculation]
  E --> G[Read-only research]
  F --> G
```

Preflight does not create the current portfolio. Review binds the input digest and explicitly acknowledged anomalies; an account total inconsistent with rows cannot be waived. Confirmation binds the review digest and commits an immutable version through the storage contract. Even competing, separately reviewed drafts of identical normalized content return one version. Importing an older confirmed date cannot move the latest portfolio backward.

The original [test](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/portfolio-ledger-cli.test.mjs) contains a useful scenario: eight competing confirmation processes return one non-duplicate commit, one version and one confirm audit event. Another case races eight independently prepared and reviewed drafts, again creating one version. **Idempotence protects the ledger effect, not merely the UI button.**

To reproduce, use a separate checkout pinned to `v2.2.2` and the [then-current CLI guide](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/docs/portfolio-ledger.md) to run `preflight` → `review` → `confirm` → `query` on synthetic inputs; the test command is `node --test test/portfolio-ledger-cli.test.mjs`. The fixed version's local-store SQLite implementation is relevant only to that historical reproduction, not a promise of later legacy database support. This is not a production PostgreSQL or hosted-deployment tutorial. No actual holdings or credentials need be sent to a model.


<span id="_3-from-overview-to-detail-return-every-number-with-its-scope"></span>
<span id="change-in-conditions-1-one-name-may-refer-to-different-funds"></span>
<span id="change-in-conditions-2-complete-holding-rows-do-not-guarantee-relationship-evidence"></span>

## 3. Move from overview to details without losing the denominator

For a total-value query, show the amount, date, currency, coverage and version first. Only fetch specific fund rows when needed. Industry or constituent look-through requires separate disclosures and their actual availability dates. Complete holding rows do not prove every fund's constituents have been obtained.

On the synthetic complete 2,200 yuan snapshot, allocation can be computed against the known total for that date. If a fund lacks NAV or an account has incomplete coverage, distinguish the known slice from the total portfolio. Do not renormalize incomplete coverage to 100% or turn a missing row into zero. The [query model](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/portfolio-ledger/query.mts) and [domain model](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/portfolio-ledger/model.mts) keep version, row identity and limits.

If the request specifies February 20 but the latest confirmed snapshot is January 31, return the actual latest snapshot on or before the requested date. Do not relabel January observations as February. Look-through also checks the disclosure's availability date; later revisions cannot become information known at the earlier date.


<span id="_4-why-a-read-only-service-can-still-calculate-proposals"></span>

## 4. Calculate a scenario without changing the account

When comparing confirmed snapshots, amount changes can be decomposed under explicit conventions into share changes, NAV changes and residual. A share change does not prove a specific transaction. Missing opening NAV may leave the exact amount difference known but its attribution unknown. Deterministic attribution explains the inputs rather than inventing a transaction ledger.

Scenario calculations require complete applicable assumptions: target weights, fees and cash floor for example. Feasible does not mean approved, ordered or traded. Bounded disclosure is not merely asking for fewer fields in the usual case: a host's [query adapter](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/portfolio-ledger/query.mts) uses fixed owner/workspace authorization for read-only queries; a model cannot choose the principal, path or confirmation operation.

One design principle from the earlier MCP remains worth preserving: report identity, date, denominator, estimation status and assumptions determine eligibility. A stale cash constraint should not erase independently valid historical holdings, but it also must not inherit permission from those holdings in a current rebalance scenario. This is a design rule for future read interfaces, not a claim that public v2.2.2 ships all the earlier private MCP tools.


<span id="_5-how-queries-should-continue-when-data-becomes-stale-or-incomplete"></span>
<span id="change-in-conditions-3-a-valuation-suitable-for-display-may-not-qualify-for-current-rebalancing"></span>
<span id="_6-three-boundaries-worth-protecting-in-a-read-only-financial-mcp"></span>

## 5. A minimal acceptance checklist for investment agents

| Injected condition | Expected observation |
| --- | --- |
| Preflight, no confirmation | No version yet; history stays empty |
| Concurrent confirmation of the same reviewed input | One version and confirm event; original result can be read back |
| Missing NAV or incomplete account | Known value separated from unknown and qualifying limits visible |
| Later disclosure or old-date import | Historical query uses information available at the time; latest identity does not move backwards |
| Guest or model-supplied owner claim | Unauthorized action rejected; read access does not grant write or trading authority |

These are source-backed ledger responsibilities and suggested checks, not certification of answers to arbitrary financial questions or proof of hosted production availability. Only after the ledger, real data and appropriate authorization are fixed can an agent analyze “what if.” What actually happened to the account remains the responsibility of original business records.

## Further Reading

- [Exact financial numbers: units and rounding](agent-numeric-kernel-exact-units-rounding.md)
- [Model understanding, code authorization](011-model-understands-code-authorizes.md)
- [Real tool-result consumption](mcp-host-from-discovery-to-consumption.md)
- [Fixed historical read-only MCP edition](https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/en/articles/portfolio-mcp-readonly-investment-data.md)

## More Reading and Discussion

Explore the [Fundlix article library](https://github.com/hpoenixf/fundlix-article) for current public module boundaries and independent verification.
