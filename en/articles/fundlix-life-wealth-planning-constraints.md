---
tags: [finance]
description: "Why total assets are not enough: Fundlix's public cash-floor, retirement-gap, and career-break calculations keep occurred facts, assumptions, constraints and life choices separate."
readingBrief:
  takeaways:
    - "Use monthly liquidity constraints, not only year-end wealth, to evaluate a one-off obligation."
    - "Retirement gap and short-term cash are separate; skipped savings may increase a long-term gap without charging separately funded living costs twice."
    - "Compare explicit changes against a fixed baseline. Unknown income, restricted assets and family constraints are not assured cash or decisions."
  appliesTo:
    - "Engineers building a user-controlled personal family office and retirement or career-change calculations."
  notFor:
    - "Personal investment advice, statutory pension entitlement estimates, future-return promises, or automatic life decisions."
---
# Wealth and Life: A Personal Family Office Calculates Constraints, Not Decisions

Imagine a fictional person thinking about taking a few months off before changing jobs. They have cash, investments and a retirement goal. The total asset number alone cannot answer the question: next month's bills need liquid cash, not assets that mature years later. Career change also depends on family time, uncertain future income and retirement funding.

An agent that simply says “you can quit” has turned a conditional calculation into a life decision. It is more useful to identify the tightest month, which constraint fails first, and what changes when an assumption changes. This article uses the **formal Fundlix v2.2.2 planning, retirement and career-break modules** and synthetic repository examples, not private data or personal investment advice.

## 1. Locate the month that reaches the cash floor

In the [public budget fixture](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/fixtures/planning-comparison/examples.mjs), available cash is 60,000 yuan and the floor is 50,000. Monthly income is 5,000 and existing savings 1,000, leaving net inflow 4,000. A 20,000 insurance premium falls in month 4. An unconfirmed bonus and assets unavailable until the following year cannot become today's liquid cash.

Before additional savings, month 4 ends at `60,000 + 4×4,000 − 20,000 = 56,000`. Additional monthly savings of 1,500 subtract another 6,000 across four months, reaching the 50,000 floor exactly. An extra 2,000 per month would breach the floor there even if the year-end balance recovered.

| Change one assumption | Binding month | Additional monthly savings | Baseline shortfall |
| --- | ---: | ---: | ---: |
| Original 20,000 premium in month 4 | 4 | 1,500 yuan | 0 |
| Increase month-4 premium to 30,000 | 4 | 0 yuan | 4,000 yuan |
| Move the 20,000 premium to month 2 | 2 | 0 yuan | 2,000 yuan |

These are the arithmetic expectations in the formal version's [budget and sensitivity test](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/planning-comparison.test.mjs), under month-end settlement and explicit provenance. They are not return forecasts: unconfirmed income is excluded and beyond-horizon liquidity remains unverified. Show the binding month and what condition would have to change instead of making a broad recommendation from the year-end total.

## 2. A sufficient cash reserve does not mean a sufficient retirement reserve

Retirement planning needs its own horizon and assumptions. The public [retirement gap calculation](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/finance/planning/retirement-gap.mts) accepts a bounded contract: CNY, zero net investment return and inflation, explicit work-stop age, end age, available retirement principal, monthly savings and an optional specified pension start. It is not a statutory benefit calculator. The zero-return model does not promise actual benefits, purchasing power or returns.

In the [fixed test](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/retirement-gap.test.mjs), the synthetic person is 50 with 180,000 yuan retirement principal; stops working at 60; saves 3,000 per month; spends 8,000 monthly until before age 70; and assumes 3,000 monthly pension from age 65. The first 60 retirement months need 8,000, the last 60 net 5,000. Under zero return and inflation, required principal is 780,000; projected principal after contributions is 540,000, a gap of 240,000. Under the same other assumptions, monthly savings of 5,000 rather than 3,000 would close that gap.

The horizon is explicitly `[60,70)`, not a forecast of financial adequacy after 70. A simple “you're fine for ten retirement years” would be more dangerous than exposing the 240,000 shortfall.

## 3. Career breaks impose two constraints, not one sum

In another public synthetic case, available cash is 60,000 yuan, the floor 30,000, living expenses 6,000 per month, permitted additional retirement gap 12,000. The original monthly retirement saving of 3,000 is paused. Living costs are funded separately from retirement savings: pausing contributions changes the long-term projection, not an extra cash withdrawal for the same living expenses.

```mermaid
flowchart TB
  A[Confirm liquid cash, horizon and assumptions] --> B[Monthly cash-floor checks]
  A --> C[Monthly retirement gap checks]
  B --> D{Both constraints satisfied?}
  C --> D
  D -- Yes --> E[Evaluate next month]
  D -- No --> F[Record first failure and reason]
  E --> G[Reached tested horizon: still feasible]
```

In the [career-break test](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/career-break.test.mjs), month 4 leaves 36,000 cash and adds 12,000 to the retirement gap, still within both limits. In month 5 cash remains at the 30,000 floor, but additional gap is 15,000. The retirement constraint fails first, so the bounded result is four months. Raising only the cash floor to 42,000 reduces the answer to three months, because cash fails in month four.

The [calculation](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/finance/planning/career-break.mts) records the first failed month and its causes; missing inputs do not turn into zero. If twelve months pass without failure, the result is “at least twelve, beyond that unverified,” not indefinite feasibility. These are mechanical consequences of finite assumptions, not career advice or a guaranteed new salary.

## 4. Facts, assumptions and personal preferences do not share one ledger

Relocation, education, retirement, career and caring for family all affect money, but they cannot each be converted into a universal “maximize returns” score. The public [planning paths module](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/finance/planning/paths.mts) separates money comparison from time, family and relocation constraints. Unknown income or family agreement remain unknown, not a decision the agent silently makes.

A useful comparison interface can express:

- Confirmed facts: available cash, existing obligations, source and dated evidence.
- Editable assumptions: future income, temporary expenses, retirement timing and acceptable constraints.
- Result and risk: binding month, retirement gap, sensitivities and incomparable parts.
- Human decision: whether the family agrees, whether the constraints are acceptable, and what additional evidence is needed.

Alternative scenarios reuse the confirmed baseline and replace only explicit variables. Each result carries its assumptions. The model can explain constraints and suggest research; actual numeric calculation follows deterministic domain code. The [boundary test](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/planning-boundary.test.mjs) specifically prevents planning code from becoming a reverse dependency of the foundation Runtime. The same separation enables CLI and GUI to use one calculation contract rather than duplicating business logic in the UI.

## Conclusion: explain the conditions instead of declaring “you can”

Wealth focuses on verifiable assets, cash and financial protection; life focuses on decisions and plans across time. Both provide inputs to computation without absorbing each other. Professionalism in a 24-hour personal family office is not always producing a definitive life answer. It is placing **facts, assumptions, constraints and choices** where they belong, so people can see what they can actually change.

Fixed-release code and test references do not mean a new model run or production acceptance. Zero return/inflation, limited horizons and manual assumptions must remain with each calculation. A test expectation is not individual advice.

Further reading: [Household cash flow and ledger](fundlix-household-ledger-cashflow.md) · [Personal portfolio ledger](portfolio-mcp-readonly-investment-data.md) · [Exact units and rounding](agent-numeric-kernel-exact-units-rounding.md).
