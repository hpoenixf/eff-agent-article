---
tags: [finance]
description: "A household ledger needs to separate actual cash flows, plans, internal transfers and debt principal. Fundlix's public monthly facts and review module illustrate savings rates, immutable revisions, coverage, and access."
readingBrief:
  takeaways:
    - "Forecasts, occurred payments and transfers are different facts; principal repayment is not consumption."
    - "Known surplus is not a complete savings rate; missing data, incomplete months and non-positive income remain unknown."
    - "Household versions, account scope and sharing approval are separate. An investment ledger must not be added twice to household assets."
  appliesTo:
    - "Engineers building household cash-flow reviews, ledgers and personal family-office applications."
  notFor:
    - "Actual private financial disclosures, automated payments or a claim that insurance and annual views have all been released."
---
# A Household Ledger Is Not a Sum of Transactions: Reliable Cash-Flow Review for Agents

An imaginary family wants to know two things each month: how much it actually saved, and how much room it has for future savings. Treating an internal transfer, a fund purchase or split repayment as ordinary consumption can produce a misleading result even on a beautiful dashboard.

A personal family office helps a household manage wealth and life. Its first step is leaving financial facts to the ledger, reasoning to the model, and decisions to the person. This article uses **Fundlix v2.2.2's formal public Household workspace, facts and review**. Examples use public synthetic fixtures or newly constructed teaching data, not personal accounts. The final section separately marks newer development work, not production availability.

## 1. Money has different identities, not one additive category

Expected salary, received salary, spending and loan principal are different events. An anticipated annual bonus is not cash already received. Moving 1,000 yuan between two household accounts is neither household income nor consumption. Repaying principal reduces debt and consumes cash without being ordinary consumption; interest is a financing expense. Fund valuation changes affect the balance sheet, not monthly salary.

The public [household fact contract](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/household/facts.mts) separates `planned`, `scenario` and `occurred` records. Each payment has its identity, actor, amount, date and optional plan reference; it cannot link to a plan with a different actor, category or period.

```mermaid
flowchart TD
    A[Income and expense plans] --> B[Monthly differences]
    C[Occurred payments] --> B
    C --> D[Actual category totals]
    D --> E[Savings]
    D --> F[Cash after principal]
    G[Internal transfers] --> H[Separate: no duplicated income or expense]
    I[Valuation changes] --> J[Separate balance sheet]
```

The diagram assigns data responsibilities rather than prescribing a model's tool order. Plans can change without replacing occurred records.

## 2. Calculate savings separately from cash remaining

In the [public synthetic fixture](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/fixtures/household/demo.mjs), March records 41,000 yuan income, 5,000 spending, 1,000 interest, 2,000 principal repayment and 3,000 internal transfer; another income is scenario-only. Under the released `monthView` contract:

| Field | Synthetic result | Explanation |
| --- | ---: | --- |
| Actual income | 41,000 yuan | Sum occurred income only |
| Spending plus interest | 6,000 yuan | Include the financing expense |
| Economic savings | 35,000 yuan | Income − spending − interest |
| Cash after loan principal | 33,000 yuan | Savings less principal |
| Internal transfer | 3,000 yuan | Separate, excluded from savings rate |
| Savings rate | About 85.37% | 35,000 / 41,000, only with complete positive income |

These figures are hand arithmetic from the published formula and synthetic fixture, not a savings target or a new model run. Real records require verified currency, period and coverage. A bank balance also need not equal monthly savings: opening balances, asset movements and valuation changes differ.

If expenses are recorded but income remains unverified, known expenses can be displayed while savings rate must not become 0% or 100%. The [public test](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/household.test.mjs) explicitly checks uncovered accounts, split payments, and hypothetical income: two occurred payments can match one obligation without counting a payment twice; scenario income never becomes actual. Incomplete coverage returns `null` for a full rate, and a mid-month record is not a complete month.

## 3. Update the household plan without rewriting what happened

One mutable “latest JSON” is not enough. Is a change to a planned obligation or an occurred payment? Which revision did the person inspect? Can they retrieve the earlier basis for a decision?

[Household workspace](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/household/workspace.mts) separates reading, preparation, review, explicit confirmation, monthly queries, version comparison and baseline confirmation. [History](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/household/history.mts) retains record ordering and scopes. Writes require the bound Owner, project and household, a valid grant, and `confirm` authority. These checks are not model instructions. Preparing produces a candidate; explicit confirmation binds the preview digest and commits the version. Sharing is separate from reading.

A person can naturally say “this month's mortgage principal was wrong” without the assistant silently overwriting all prior records. Source, revision and actual storage effect explain why the savings rate changed.

## 4. Combine household assets and cash flow without double counting

Overview may combine manual cash/debt records with confirmed investment ledgers. Adding both a portfolio's component rows and its total as extra household assets duplicates value. A repeated exact version can be deduplicated, while differing version hashes can still cover overlapping accounts. [Household review](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/household/review.mts) and the public test distinguish these cases and refuse a full net total when coverage or overlap prevents it.

Household membership also does not grant unrestricted visibility into another person's portfolio. A shareable household overview and detailed private records require distinct scopes, with a real authorization check rather than a model assertion.

## 5. From monthly facts to a full period: never average monthly percentages

In the development snapshot [d8d4b5d8](https://github.com/hpoenixf/fundlix/tree/d8d4b5d83cad6183878da3ccf01ea866fe8cf101), the new [cashflow-period](https://github.com/hpoenixf/fundlix/blob/d8d4b5d83cad6183878da3ccf01ea866fe8cf101/src/household/cashflow-period.mts) combines latest authorized monthly views over one to twelve contiguous months. This implementation **is not in the v2.2.2 formal tag**. Period savings rate divides total savings by total income, not the average of monthly percentages. For synthetic A: income 10,000, savings 5,000 (50%), and B: income 20,000, savings 5,000 (25%), the period rate is 10,000/30,000 ≈ 33.33%, not 37.5%.

Missing months or unknown income/spending/interest preserve a gap rather than substituting forecasts for facts. Development [household-finance tests](https://github.com/hpoenixf/fundlix/blob/d8d4b5d83cad6183878da3ccf01ea866fe8cf101/test/household-finance.test.mjs) cover period calculation, missing/negative conditions, insurance coverage and sharing. Existing code and tests are not a release or deployment certificate. Policy coverage, occurred premiums and insured amount are different identities; coverage cannot be booked as cash assets.

## Conclusion: make the facts trustworthy first

A useful household ledger yields a small, checkable result and visible gaps when a person asks about savings. It need not transfer accounting complexity to the interface: the underlying values still need source, scope, date and version, so later retirement, career-change or risk planning has a defensible basis. **Plans describe choices; facts record what happened.** Keeping them separate makes a 24-hour personal family office more than a talking spreadsheet.

Further reading: [Personal portfolio ledger](portfolio-mcp-readonly-investment-data.md) · [Life planning as constraint comparison](fundlix-life-wealth-planning-constraints.md) · [Model understanding, code authorization](011-model-understands-code-authorizes.md).
