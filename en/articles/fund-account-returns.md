---
title: "The Fund Gained 20%. Why Didn't My Account?"
date: 2026-12-23
tags:
  - Finance
  - Fintech
description: "A fund gains 20% in six months. You contribute 11,800 yuan in two installments and earn 800 yuan. Calculate your account return from three cash flows, then use a ChinaAMC CSI 300 ETF quarterly report and distribution notice to find the 12 yuan a ledger can easily miss."
readingBrief:
  takeaways:
    - "Money contributed later did not participate in gains earned before it arrived. Compare returns by accounting for how long each contribution was invested."
    - "In this example, the time-weighted return is 20%, the money-weighted return for the same 182 days is 10.25%, and the spreadsheet's XIRR is an annualized 21.62%."
    - "Count distributions retained in the account as assets. Record them as external payments only when they leave the account. Holding market value alone may omit cash."
    - "Without a pre-contribution valuation, it may still be possible to calculate the money-weighted return. If even the ending NAV was not available at the cutoff, a number published later cannot answer the question as of that date."
  appliesTo:
    - "Reviewing fund statements with additional contributions and cash distributions, or designing return explanations for investment research assistants."
  notFor:
    - "Inferring a particular platform's return algorithm, forecasting future returns, or reconstructing personal transactions that were not provided."
---

# The Fund Gained 20%. Why Didn't My Account?

You enter two fund NAVs in a spreadsheet. The ChinaAMC CSI 300 ETF (510330) had a net asset value of 4.0076 yuan per unit on March 31, 2025, and 4.8120 yuan on September 30. Divide the latter by the former and subtract one: NAV per unit rose **20.07%**. But open the third-quarter report and look at the line for the past six months. It says **21.81%**.

Before entering a single personal transaction, the two methods already differ by 1.74 percentage points. Now suppose you bought more units at the end of June and received a cash distribution in July. Which figure should you compare with your account?

Hold off on attributing the discrepancy to purchase timing. Dividing one unadjusted NAV by another leaves out cash distributed between those dates. Even after recovering that cash, there is another question to answer. **How much of your money was actually in the fund on the days when it rose?**

## The 800 yuan had already been earned when you added money

Switch to a fictional fund with round numbers. Assume trades occur at that day's NAV, with no taxes or fees. The account holds only the fund and cash it distributes; cash earns no interest. The dates deliberately divide the period into two intervals of exactly 91 days each.

| Date | What happened | Account assets afterward | Investor cash flow (yuan) |
| --- | --- | ---: | ---: |
| 2025-03-31 | Contribute 4,000 yuan and buy 4,000 units at 1.00 yuan each | 4,000 yuan | −4,000 |
| 2025-06-30 | NAV rises to 1.20 yuan; existing units are worth 4,800 yuan. Contribute another 7,800 yuan and buy 6,500 units | 12,600 yuan | −7,800 |
| 2025-07-15 | A distribution of 0.06 yuan per unit; assume ex-distribution and payment occur that day, with NAV falling to 1.14 yuan | Holdings 11,970 yuan, cash 630 yuan | 0 |
| 2025-09-29 | NAV is still 1.14 yuan; value the account at its total assets on that date | 12,600 yuan | +12,600 |

The positive number on the last line represents how much you would get back if you took all the money out of your account that day. This is a convention for calculating returns; it does not require you to actually sell the fund.

Cover the bottom half of the table with a piece of paper. Before you contributed more on June 30, you had already earned 4,800 − 4,000 = **800 yuan**. Uncover the rest. At the end you earned 12,600 − 4,000 − 7,800 = **800 yuan** in total. The second, larger contribution caught none of those gains.

Divide 800 by the cumulative contributions of 11,800 to get **6.78%**. That answers the question, “For each 100 yuan I contributed in total, how much did I earn?” Move the second contribution three months earlier while holding total contributions and ending assets constant, and the ratio will not budge. It cannot tell you how long the money was at work.

## Calculate the return of one fund unit, then the whole account

If you held one unit for the entire period, at the end you would have a unit worth 1.14 yuan and 0.06 yuan in cash. With the distribution held in cash, the fund holding return over these 182 days is **(1.14 + 0.06) ÷ 1.00 − 1 = 20%**. Using the unadjusted NAV alone would give just 14%. Here the NAV remains unchanged after the distribution, so reinvesting it at the ex-distribution NAV would produce the same ending result.

For the whole account, there are two correct balances on June 30. The balance before the contribution is 4,800 yuan, and the balance after it is 12,600 yuan. The first closes the initial subperiod; the second opens the next.

| Period | Beginning assets | Ending assets | Return for this subperiod |
| --- | ---: | ---: | ---: |
| 91 days before the contribution | 4,000 yuan | 4,800 yuan | 20% |
| 91 days after the contribution | 12,600 yuan | 12,600 yuan | 0% |

Multiply the two growth factors: **1.20 × 1.00 − 1 = 20%**. This is the time-weighted return (TWR). It describes how assets performed over time, removing balance changes caused by external transfers themselves.

Here the account TWR happens to equal the fund holding return. If you had left the additional contribution in cash for a month and missed part of a rally, that idle cash's performance would count too. TWR removes the act of transferring money in; it does not erase how you use it afterward.

## The spreadsheet says 21.62%. How can that be higher?

Enter the next three rows in a spreadsheet, formatting column A as dates and column B as numbers. The distribution stayed in the account, so the final 12,600 yuan already includes it.

| Column A: date | Column B: amount (yuan) |
| --- | ---: |
| 2025-03-31 | -4000 |
| 2025-06-30 | -7800 |
| 2025-09-29 | 12600 |

Enter `=XIRR(B2:B4,A2:A4)` to get **21.6158%**. First look at the unit of measurement. XIRR uses the actual number of days between cash flows and a 365-day year to solve for the **annualized rate** that brings every cash flow to the same ending value. The 20% we just calculated covers only 182 days.

You can check this without a spreadsheet. Suppose the money grows at a constant rate per 91-day period. Try 5%.

- The first contribution goes through two periods: 4,000 × 1.05 × 1.05 = 4,410 yuan.
- The second contribution goes through just one: 7,800 × 1.05 = 8,190 yuan.
- Together they are exactly 12,600 yuan, matching the statement.

The 5% here is an equivalent rate that balances the cash flows. Actual returns in the two periods were 20%, then zero. Compounding the equivalent rate over the full 182 days gives **1.05² − 1 = 10.25%**. Extending it to a year yields **1.05^(365/91) − 1 ≈ 21.62%**. Conversely, calculate `=(1+XIRR(B2:B4,A2:A4))^(182/365)-1` with the unrounded spreadsheet result to get back to 10.25%.

Now the comparison is meaningful. Over the same 182 days, the account's time-weighted return was **20%**, and its money-weighted return was **10.25%**. The latter is lower because most of the invested principal experienced only the flat second half. Neither calculation changes the **800 yuan** you earned.

## Back to the quarterly report: investigate a discrepancy of only 12 yuan

The ETF's third-quarter report offers another way to check the numbers. Its second-quarter report discloses NAV growth of 2.33% for that quarter; the third-quarter report discloses 19.04% for the next quarter. Chain the rates at their published precision: **1.0233 × 1.1904 − 1 ≈ 21.81%**, matching the six-month return in the third-quarter report.

Where did 20.07% come from? A Fundlix offline example uses the same public NAVs to make two ledgers. The trades are fictional and assumed to occur at quarter-end NAVs, with fees ignored. Actual exchange-traded ETF prices must be taken from trade confirmations.

On March 31, you spend 400.76 yuan for 100 units. On June 30, NAV is 4.1009 yuan, making the original holding worth 410.09 yuan. You contribute 410.09 yuan to buy another 100 units. On the July 11 record date, you hold 200 units. The announcement declares a distribution of 0.600 yuan per 10 units, ex-distribution on July 14 and payable July 17: **12 yuan**. On September 30, the 200 fund units are worth 962.40 yuan.

The two ledgers differ in precisely one place: whether the ending balance includes the 12 yuan retained as cash.

| Ending assets used | Ending total | 183-day TWR | Annualized XIRR |
| --- | ---: | ---: | ---: |
| Holding market value alone | 962.40 yuan | 20.0719% | 57.2005% |
| Holdings plus cash | 974.40 yuan | 21.5690% | 62.3759% |

The TWR of the incomplete ledger matches the NAV change from start to finish exactly. The reason is in the arithmetic. The second purchase precisely doubles the units held, so both numerator and denominator of the second subperiod have a factor of two. After cancellation, only the initial and final NAVs remain. **Use a NAV change to check a ledger that omits the same distribution, and the incorrect ledger can pass.**

After adding the cash, the calculation is `(410.09/400.76) × (974.40/820.18) − 1`. The resulting 21.5690% applies to the account that retains distributions in cash. The 21.81% is the NAV growth rate disclosed by the fund. If you reinvested the distribution, the additional units would also rise or fall with NAV. Three quarter-end NAVs and the distribution amount are not enough to calculate how many units could have been purchased on the ex-distribution date. Nor can the remaining discrepancy be attributed directly to fees or the timing of the additional purchase.

When checking your own ledger, first find out where the distribution went. If the money was transferred to a bank account outside the measurement boundary, record it as money received by the investor on the actual transfer date and exclude it from ending assets. If reinvested, check the new units. If your return series already accounts for distributions, adding the same cash a second time overstates return.

## One line of data is missing. What can the research assistant still tell you?

Give the first example to a research assistant but remove the valuation before the second contribution. Do not provide the units and NAV it could use to reconstruct that valuation, either. Both contributions and the final assets remain, so XIRR is still an annualized 21.62%. But who can establish that the 800 yuan was earned before the second contribution?

Try changing the pre-contribution assets to 4,000 yuan. The first subperiod is flat; the second grows from 11,800 to 12,600 yuan. Now TWR is **6.78%**. Both paths have identical bank cash flows and final assets. To distinguish them, the assistant should request the asset snapshot before the second contribution, or reconstruct the full balance from the units, NAV, cash and other relevant data at the time.

Fundlix's offline yuan-denominated calculator returns the two figures independently. If an intermediate pre-transfer valuation is missing, TWR identifies the missing date while XIRR is solved separately. If even the contribution date is unknown, the precise annualized rate above cannot be reused. If the cash flow sign changes several times because of deposits and withdrawals, the program flags the possibility of multiple solutions. It aggregates transfers by day, so a daily net amount cannot recover which parts of an intraday price move each transfer experienced.

For a QDII fund investing in overseas markets, there is a further question: **Was this NAV actually available at the time?**

In another deliberately constructed Fundlix fixture, the US-dollar share-class NAV for December 31, 2025, is not disclosed until January 6, 2026. If the report cutoff is January 5, the ending assets are unknown, and both returns must be left blank. Only on January 6 can the calculator convert the ending assets into 781 yuan using the fixture's specified **December 31** exchange rate. What has become known is the value at the end of last year; it is not January 6 market data.

These dates are synthetic. For a real product, check the specific share class and prospectus. The ChinaAMC Hang Seng Biotech ETF (QDII), for example, specifies both NAV disclosure on open days and exchange rates for valuation. For currencies such as the Hong Kong dollar, it uses the prescribed central parity rate for the valuation date. If the share-class NAV is already denominated in yuan, do not multiply it by an exchange rate again.

Return to the additional contribution of 7,800 yuan. If an assistant merely says, “You bought too late,” ask it: **“How do you know the 800 yuan was earned before my additional purchase?”** The evidence that answers the question is the 4,800 yuan in the June 30 pre-transfer valuation. Without it, the assistant can still help calculate returns, but cannot confidently explain the timing.

## Sources and reproduction

- ChinaAMC's CSI 300 ETF 2025 [first-quarter report](https://www.sse.com.cn/disclosure/fund/announcement/c/new/2025-04-22/510330_20250422_TPUW.pdf#page=3), [second-quarter report](https://www.sse.com.cn/disclosure/fund/announcement/c/new/2025-07-21/510330_20250721_ZVQC.pdf#page=3) and [third-quarter report](https://www.sse.com.cn/disclosure/fund/announcement/c/new/2025-10-28/510330_20251028_4HQR.pdf#page=3), as disclosed through the Shanghai Stock Exchange. Ending NAV is in section 3.1, and periodic NAV growth in section 3.2.1. Sections 1 and 2 of the [July 9 profit distribution notice](https://www.sse.com.cn/disclosure/fund/announcement/c/new/2025-07-09/510330_20250709_NUD0.pdf) specify the distribution and its dates.
- [The Shenzhen office of the China Securities Regulatory Commission on selecting a fund distribution method](https://www.csrc.gov.cn/shenzhen/c105614/c7521979/content.shtml) explains cash distributions and reinvestment. In the [updated prospectus of the ChinaAMC Hang Seng Biotech ETF (QDII)](https://www.chinaamc.com/upload/resources/file/2026/05/29/f5982e09f8794a47adfa0f1615674c8c.pdf), search for the original Chinese phrases `估值日中国人民银行` (People's Bank of China on the valuation date) and `披露开放日` (disclosure on open days).
- Section 2 of the [CFA Institute's GIPS Standards Handbook for Firms](https://www.gipsstandards.org/wp-content/uploads/2021/04/gips-standards-handbook-firms.pdf#page=109) explains external cash flows, subperiod valuations and linking returns. [Microsoft Excel's XIRR documentation](https://support.microsoft.com/zh-cn/excel/functions/xirr-function) specifies dates, cash flow signs and the 365-day discounting convention.
- Fundlix's [account return calculation code](https://github.com/hpoenixf/fundlix/tree/5e6e87f5e9c65b24243f1efe966b72cdbc006c86/src/finance/planning), [domestic ETF observations and fictional cash flows](https://github.com/hpoenixf/fundlix/tree/5e6e87f5e9c65b24243f1efe966b72cdbc006c86/examples/account-returns-nav), and [synthetic QDII data](https://github.com/hpoenixf/fundlix/tree/5e6e87f5e9c65b24243f1efe966b72cdbc006c86/examples/account-returns-qdii). Associated merged pull requests: [#757](https://github.com/hpoenixf/fundlix/pull/757), [#758](https://github.com/hpoenixf/fundlix/pull/758), [#768](https://github.com/hpoenixf/fundlix/pull/768).

After installing dependencies at the repository root with the specified commit checked out, run these two commands. The first compares ledgers with and without the distribution; the second compares whether returns can be calculated before and after NAV disclosure. The 4,000-yuan example was created separately for this article and can be recalculated directly from the tables above.

```bash
node examples/account-returns-nav/replay.mjs
node examples/account-returns-qdii/replay.mjs
```
