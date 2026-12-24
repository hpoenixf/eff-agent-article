---
title: "Where Did 4.31% Come From? Fundlix Data, from Source to Report"
description: "Start with an observed 4.31% and a missing Saturday. A simulated revision shows why today's rate may be unusable in a historical report and how to check timing, sources and permissions."
date: 2026-12-19
readingBrief:
  takeaways:
    - "Verify installation, network permission, and data availability separately. A public endpoint does not imply network access by default."
    - "Match the metric, date, unit, basis, and information cutoff before comparing numbers from different sources."
    - "Distinguish an absent observation from a failed request or a value you could not yet have known. Fill none of these with zero or the last seen value."
    - "Trace report values to structured evidence and the original source. Use frozen inputs to reproduce a past run."
  appliesTo:
    - "People connecting financial data to agents, research tools, or scheduled reports that readers need to verify."
  notFor:
    - "Live quotes, trading signals, certification of historical snapshots, or comprehensive provider acceptance."
---

# Where Did 4.31% Come From? Fundlix Data, from Source to Report

Ask a research assistant for SOFR on January 3 and 4, 2025. The line to watch is the second one. The rate for the January 3 effective date was **4.31%**. January 4 was a Saturday, and the [New York Fed’s query endpoint](https://markets.newyorkfed.org/api/rates/secured/sofr/search.json?startDate=2025-01-03&endDate=2025-01-04) returned no observation for that date. The report should leave the row empty and the chart should omit the point. Carry Friday’s value into Saturday and the chart looks tidier, but readers can no longer tell which day actually had a reading.

SOFR is the Secured Overnight Financing Rate published by the New York Fed. The example asks a narrow question: is there a citable observation for a given **effective date**? It says nothing about the latest rate, asset prices, or fund returns. Because the question is narrow, we can follow its answer all the way through: Who supplied 4.31? Which day did it belong to? In what unit? Why could we not put a value on the second date? The [New York Fed’s SOFR page](https://www.newyorkfed.org/markets/reference-rates/sofr) defines the rate and explains its publication schedule.

![Fundlix Data enables SOFR explicitly, preserves 4.31% for January 3 and leaves January 4 null without a chart point. The report and JSON preserve the evidence.](../../visuals/fundlix-data-source-to-report-panorama/fundlix-data-source-to-report-panorama-en.svg)

[Enlarge the data flow diagram](../../visuals/fundlix-data-source-to-report-panorama/fundlix-data-source-to-report-panorama-en.svg)

## Is the closing price the unit NAV?

In an empty practice directory, use Node.js 26.15.1 and npm. Installing [the pinned package](https://www.npmjs.com/package/@fundlix/data/v/1.5.1) needs network access and writes package files and dependencies here. The exercise itself only reads a synthetic example and prints to the terminal. No key, database or model call is needed.

```sh
npm init -y
npm install --save-exact --ignore-scripts --no-audit --no-fund @fundlix/data@1.5.1
./node_modules/.bin/fundlix-data
```

Find the observation: its metric is unit-nav, its synthetic date is 2028-02-29 and its value is 1.2345. Do not substitute a closing price. The exercise fetches no real rates. This is a separate exercise, not a replay of the historical run below.

## What does the reader think they bought when the report says “return”?

“The fund rose yesterday.” Which security, what date, and which price? An exchange buyer transacts at a market price. A fund manager calculates net asset value. An off-exchange feeder fund can have share classes and valuations of its own. Similar names or exposure to the same index do not make them the same instrument. A change in an exchange-traded quote cannot, on its own, establish what an off-exchange investor earned.

The [offline fixture](https://github.com/hpoenixf/fundlix-data/blob/v1.3.0/examples/fund-observations.v1.json) places a synthetic unit NAV of 1.2345 and a synthetic market close of 1.3200 on the same day. It makes an excellent first installation test. Ask for unit NAV and reverse the input order: a selector using nothing but code and date might change its answer. A selector that also binds market, share class and metric should not. No commercial account is required to expose an ambiguity that could otherwise invalidate a whole report.

The research host understands the user's question and project permissions. The source adapter knows what the provider means by each column. The calculation layer knows which units it accepts. The report explains what the evidence permits. A model can help with that explanation; asking it to infer the other three contracts from an attractive column label is a different proposition. A natural-language interface needn't force a user to complete a form, but it should clarify a name that can denote several instruments or state which interpretation it used.

An outsider asking to compare two funds may want share-class NAVs over common dates, or market price versus NAV for the same traded fund. Put the latter in distinct columns with distinct labels. If an abbreviated name cannot identify the share class, a short follow-up is cheaper than guessing a code. A good data layer can return the missing condition, not just a table of numbers.

## Installed does not mean allowed to go online

Fundlix Data ships independently. Fundlix still owns the research session and the report. Data talks to the source, identifies the metric, and returns a standardized observation. The host decides which source to expose, what can enter a calculation, and how to present the result. Each side can be tested independently: writing a provider adapter does not require bringing up the whole workbench, and editing the report layout does not require changing an upstream request.

A clean `npm ci --ignore-scripts` on [Fundlix commit `73a49de`](https://github.com/hpoenixf/fundlix/commit/73a49dede0046aff45aaa2385e80d4cc5af53802) installed the locked [`@fundlix/data` 1.3.0](https://github.com/hpoenixf/fundlix-data/releases/tag/v1.3.0), and both CLI entry points were usable. “Optional dependency” does not mean “absent by default.” It was installed normally. A separate `npm ci --omit=optional` test confirmed that the host’s built-in **offline Data Bridge** could still read a synthetic fixture. It did not establish that the rest of the app works without the dependency.

Even when installed, SOFR was not discoverable by default. For the local data session, the operator explicitly enabled `--public-sofr`. This allowed the installed Data MCP tool process to read the designated public endpoint. The endpoint requires no API key, but it still requires network access and the host’s permission. Enabling it does not enable other sources. The [Data 1.3.0 MCP documentation](https://github.com/hpoenixf/fundlix-data/blob/v1.3.0/MCP.md) distinguishes bundled samples, local data explicitly supplied by the caller, and the opt-in public SOFR dataset.

## Which doors must a new source pass?

Installation distributes software. Discovery advertises an available capability. Entitlement permits a particular user to access it. A successful read establishes that a specific observation was obtained under specified conditions. A data license determines what may subsequently be shared. Calling all five “integrated” is how a provider name in a menu turns into a promise of complete market coverage.

![Roadmap: separate validation from licensing。① Discover and license: Check reading rights and purpose；② Fetch real data: Keep source, time and gaps；③ Verify comparability: Preserve failures and replay cases；④ Check redistribution: Reading rights do not imply reuse](../../visuals/fundlix-data-source-to-report-panorama/data-source-gates.en.svg)

[View full figure 2](../../visuals/fundlix-data-source-to-report-panorama/data-source-gates.en.svg)

The [versioned user guide](https://github.com/hpoenixf/fundlix-data/blob/v1.3.0/README.zh-CN.md) offers different entry paths. An offline fixture needs no account. An explicitly enabled official public source can provide a narrow observation without a provider key. A licensed source requires the operator's own entitlement and a verified market, share class and date. The SEC reader in this version covers a particular issuer, reporting period and consolidated annual revenue item, not an arbitrary issuer or fiscal quarter. Public access does not waive an official source's access requirements; do not invent contact details on a user's behalf.

“Supports international markets and major institutions” offers a contributor little to reproduce. “This command reads one effective date from the named official series, does not call a model, and leaves a missing day missing” describes a small but testable product. An assistant helping a newcomer should first complete that narrow task. It should not search for someone else's API key or sign the user up for a service they did not request.

Much of the cost of a new source lies outside the HTTP request. A public page may have no suitable automated interface. An account may authorize reading but not redistributing a history with an open-source package. A response may have the value but no identifier with which to independently verify its subject. A documented entitlement path, a reader for a user's own authorized file, or an explicit unsupported status can be a more useful delivery than another menu item. Free, keyless, openly licensed and redistributable are four different claims.

## A number needs a date, a unit, and a basis

The session picked dataset `reference-rates.sofr` and metric `rates.sofr`, then queried `2025-01-03` and `2025-01-04` separately. The tool returned structured output. The host read a declared field mapping rather than extracting numbers from prose or silently taking a row for another date. The [host connector specification](https://github.com/hpoenixf/fundlix/blob/73a49dede0046aff45aaa2385e80d4cc5af53802/docs/data-connectors.md) distinguishes structured output, display text that cannot be used for calculations, and field or date mismatches.

| What to check | What it means here |
| --- | --- |
| Value, unit, basis | The decimal value is `4.31`, the unit is `percent`, and the basis is `effective-day`. The report shows 4.31%. If a formula expects a proportion, convert explicitly to 0.0431. |
| Observation, publication, retrieval | Observation date says which day the rate belongs to. Publication date says when it could be known. Retrieval time says when the program read it. None can stand in for another. |
| Information cutoff | `knownBy: null` looks up a historical effective date without reconstructing the information available then. Set a cutoff for a point-in-time exercise; the MCP contract excludes observations with a later or unknown publication date. |
| Source identity | Keep the provider, original reference, and evidence for its identity. A provider name typed into a local file is not a response actually retrieved from that provider. |

If the question is what was known **on** January 3, finding a rate dated January 3 in a later request does not show it was already public that day. Conversely, a task that asks only for the effective-date observation should not acquire an unstated cutoff and then treat a filtered value as a stopped publication. Set the date semantics before retrieving the data.

## Do not squeeze three clocks into one date field

The observation date says what day a number describes. The disclosure date says when it became knowable. Retrieval time says when this program got this particular response. Today's historical query can answer what a past effective-day value was. Reconstructing what a researcher could have used at that time requires a cutoff on the information set. An official page available today does not establish what a person saw that morning.

![Replay asks what was already published。Effective time: When the observation applies；Publication time: When the source made it public；Retrieval time: When this system retrieved it](../../visuals/fundlix-data-source-to-report-panorama/data-three-clocks.en.svg)

[View full figure 3](../../visuals/fundlix-data-source-to-report-panorama/data-three-clocks.en.svg)

Imagine an entirely fictional fund whose end-of-March holdings are published in mid-April and downloaded in May. They can support a retrospective account of March holdings, explicitly described as retrospective. They cannot support a statement about information available to investors at the end of March. A question about early April is not answered by the date printed next to the portfolio. The application must decide which clock governs the question, not simply store all three dates and hope the right one wins.

A subsequent correction complicates the example. The same URL may now serve a revised report. Its reporting period and even prominent publication date may be unchanged. To explain an earlier report, connect the run to the source version and input it was allowed to retain. Where a license forbids keeping the entire response, preserve permitted excerpts, retrieval information and the source's public identifiers; say which portion cannot be reconstructed verbatim. Reproducibility is not a license to publish a vendor's history.

Date precision matters too. An observation may be day-level while an “available before market open” question requires a time and time zone. Friday's trading session in one market does not certify that all disclosures from another market were already public. When only a date is provided, claim day-level eligibility if justified; don't invent a midnight publication instant. For SOFR the distinction translates into two plain sentences: “The source reports this value for that effective day” and “A researcher knew this value at that particular time.” Each requires different evidence.

### One millisecond apart, which rate could the researcher cite?

Change “What does today's query return for March 7 SOFR?” to “Which March 7 rate could I cite on the morning of March 10?” The effective date stays put. The second question requires a history of releases.

The **synthetic fixture** in [Fundlix Data #39](https://github.com/hpoenixf/fundlix-data/pull/39) uses invented rates and publication times. Keep these separate from the observed 4.31% at the start of this article. For March 7, 2025, the initial release arrives on March 10 at 08:01 New York time and a revision at 14:33. Daylight saving time puts those events at 12:01 and 18:33 UTC.

| Report cutoff on March 10 (UTC) | Usable rate | Evidence |
| --- | --- | --- |
| 12:00:59 | `null` | One second before the first release, `not-yet-published`. |
| 13:00:00 | 4.34% | Only the initial rate is public. |
| 18:32:59.999 | 4.34% | One millisecond before the revision, the initial rate still applies. |
| 18:33:00 | 4.36% | The revision falls exactly on the inclusive cutoff. |

Delete the initial release and keep only the correction. The morning report can no longer substantiate 4.34%. Backfilling 4.36% would leak future information. A missing initial release or coverage ending before the cutoff yields `incomplete-history`. No history file yields `history-unavailable`. Both indicate gaps in evidence. In the first row above we actually know publication had yet to happen.

Two more timestamps matter. The caller declares complete coverage through March 11 at 00:00 UTC. Retrieval follows at 00:01. This history can reconstruct public availability under that assumption. Proving that our system received the rate the previous morning would require retrieval records from that run.

### One response, three different questions

Suppose the endpoint returns HTTP 200 with only the revised 4.36%, its effective date and the revision timestamp. Before switching providers, read out the sentence you want to put in the report.

- **“What was the revised rate for March 7?”** After checking the instrument, unit and effective date, cite 4.36% and label it as a revision.
- **“What could the market see at 13:00 UTC on March 10?”** You can rule out 4.36%. You cannot infer 4.34%. Find the initial release and the revision history through the cutoff.
- **“Which rate did our assistant use at 13:00?”** Even a complete public archive leaves this open. Check which input the calculation selected in that run. A retrieval log alone records what arrived.

The questions concern a value, the version available at a particular time and an observed action. **Write down the conditions for each claim to see what evidence is missing.** If a request specifies dollars but the response omits the currency, check the provider contract or instrument definition. If the currency remains unclear, quote the raw figure with that caveat and defer conversion and aggregation. Repeating the request ten times cannot supply a missing definition.

For an evaluation, give the assistant the same response for all three questions. Then add only a public archive covering the cutoff. The second question becomes answerable. The third stays open until you supply the input actually used in the calculation. The data layer describes versions and gaps. The evaluation checks whether the assistant changes precisely the claim that the new evidence supports.

### How precise is the public archive?

[The New York Fed](https://www.newyorkfed.org/markets/reference-rates/sofr) defines the measure. When the author of #39 checked [the official response for this effective date](https://markets.newyorkfed.org/api/rates/secured/sofr/search.json?startDate=2025-03-07&endDate=2025-03-07), it contained one row with an effective date and revision indicator but no per-version publication times. The fixture cannot fill that gap. One response also cannot establish what every historical channel offers.

Give a historical evaluator the cutoff, version sources, publication times and coverage declaration. A final value available today alone cannot disprove an answer from that morning. Instead, test whether the agent can identify the missing evidence. All 87 tests passed in #39. The SDK, CLI and MCP used the same synthetic history to check selection. History carries the label `caller-supplied`. The tests neither certify vendor coverage nor backtest a live strategy.

### One 4.31% observation, three questions

A synthetic fixture can put the boundary within a millisecond. A historical archive may not. ALFRED’s [January 6 vintage](https://alfred.stlouisfed.org/release?rd=2025-01-06&rid=445) lists **4.31% SOFR** for January 3, 2025. Its [January 3 vintage](https://alfred.stlouisfed.org/release?rd=2025-01-03&rid=445) still ends with January 2 at 4.40%. The [New York Fed’s publication convention](https://www.newyorkfed.org/markets/reference-rates/additional-information-about-reference-rates) helps explain why the two dates differ, but neither the daily archive nor that convention establishes exactly when this observation first appeared.

| Question | What the answer can say |
| --- | --- |
| Look up the January 3 observation now | 4.31%, as a retrospective lookup. |
| Stand at noon New York time on January 4 and ask only about January 3 | Not available by the cutoff. Do not pull 4.31% forward or relabel January 2’s 4.40%. |
| Look up January 3 in the January 6 end-of-day vintage | 4.31%, as recorded in that day’s archive. |

Data’s as-of selection fixes the observation date first, then chooses among the versions available by the cutoff. [Eval #126](https://github.com/hpoenixf/fundlix-eval/pull/126) independently checks the finished answer: the reference passes all three conditions, while each deliberate error is rejected in the relevant condition, one for using future information and the other for substituting a stale value. These are three conditions on one real observation, not three independent samples or a model run. Apply the same distinction to macroeconomic releases and filings. If the evidence is daily, do not claim availability at an exact intraday time.

## A Saturday gap is not a disconnected network

The source responded successfully but had no record for the requested Saturday. That is `missing`: the observation is `null`, the HTML report does not plot a point, and a calculation that requires that day has no input. A timeout, network error, or unexpected response shape does not establish that the source has no record. Treat that as retrieval failure. There is a third case: an observation eventually exists but falls outside the information cutoff. Each can look blank to a reader, but each calls for a different decision.

First ask whether you received a valid response. Next, check for the exact date. Finally, apply the cutoff. If the network failed, an authorized retry with the original query is a new retrieval attempt. If the source really has no record that day, rerunning the request is not grounds for plotting a value. If an upstream field changed, repair the mapping and test it against a fixture instead of turning the mismatch into an absent observation. A visible gap is easier to explain than a silently edited series.

## Diagnose the blank cell

First ask if a valid response was received. Then ask if the requested day was inside the reader's supported window. Only then ask what the source actually reported. A blank might reflect no observation, a window that doesn't reach that far back, disclosure after the cutoff, a missing entitlement, a changed response schema, or failure to verify subject identity. At minimum distinguish “there is no observation in this successful response” from “we don't know whether there is an observation.”

![Name the state before drawing a conclusion。Why is it missing?: Check calendar, source and access；None was expected: Closed market or no update due；Expected but absent: Separate delay, limits and failure](../../visuals/fundlix-data-source-to-report-panorama/data-missing.en.svg)

[View full figure 4](../../visuals/fundlix-data-source-to-report-panorama/data-missing.en.svg)

No Saturday record in a valid response is a reason to leave a gap. A timeout might justify another authorized fetch; it is not evidence that the market was closed. A rolling historical window cannot certify zero trading on a date it excludes. An entitlement failure belongs with the account holder. It does not authorize using another customer's credentials, enabling a paid source or inserting an offline fixture into a live report.

Forward fill can be legitimate under an explicit presentation rule. “Most recently reported as of this date” is useful, but it must not masquerade as “observed again on this date.” The [API contract](https://github.com/hpoenixf/fundlix-data/blob/v1.3.0/API.md) and guide distinguish daily observations from the most recent available value. A reader can ask for the last known value and its date. The graph should not silently pronounce “no change” on an unobserved day, and a calculation requiring continuous observations should report its missing input.

Build a three-day synthetic test. Day one reports an actual zero. Day two returns a valid result with no observation. Day three simulates broken connectivity. Display a zero, a missing observation and an acquisition failure respectively. Add a value with a known valuation day but unknown disclosure date. It should be excluded in historical-as-known mode, not indiscriminately thrown away in every retrospective mode. These are inexpensive regression cases for every new adapter.

## Two genuine numbers can still make a false line

A chart with twenty points from one price series and a final point from another may show a convincing turning point that neither source ever reported. The values can be individually true and the join false. The problem is semantic rather than numeric; it need not trip a type check or exceed an outlier threshold.

The [v1.3.0 API](https://github.com/hpoenixf/fundlix-data/blob/v1.3.0/API.md) gives a concrete contrast. The Alpaca reader gets historical, unadjusted daily bars for supported US symbols on the IEX feed. IEX is one venue, not a consolidated market; the returned bar start isn't a closing-auction timestamp. A separate HiThink reader returns forward-adjusted prices for validated mainland ETF identifiers on Shanghai dates. Where its currency isn't established, it remains unknown. Appearing together in a provider catalog means that both capabilities have definitions. It does not make their instruments, venues, dates or price bases interchangeable.

![Match venue, adjustments and the unit。IEX daily bar: Single venue, unadjusted；Adjusted price: Past price adjusted by policy；Fund NAV per share: Per-share value, not a trade](../../visuals/fundlix-data-source-to-report-panorama/data-comparability.en.svg)

[View full figure 5](../../visuals/fundlix-data-source-to-report-panorama/data-comparability.en.svg)

Before subtracting or joining, check instrument and share class, market or venue, exact metric, unit and currency, date convention, and information cutoff. If any is unconfirmed, showing two observations side by side may still be useful. Subtracting, averaging or splicing them as a single series usually isn't. “Not comparable under these conditions” gives the reader something actionable: establish the missing metadata or choose two observations with the same definition.

For two comparable synthetic NAVs, 1.2345 and 1.2346 differ by 0.0001. A predeclared tolerance can address rounding precision. No tolerance repairs different instruments or different definitions. Keep both inputs, their difference and the chosen tolerance. Do not enlarge it after seeing the result or use it in lieu of a missing value.

A feeder and its target ETF illustrate a similar issue of identity. Their relationship is not equivalence. Counting the feeder's holding in the ETF and then adding the ETF's already attributed constituent positions as additional direct holdings can push exposure above 100%. State the look-through level and the denominator, and mark undisclosed holdings or cash. Knowing some holdings does not establish complete portfolio return.

## Two cross-market exercises: did you translate the number correctly?

Suppose an asset is denominated in US dollars and a household budget is in Canadian dollars. For an amount of one hundred US dollars, CAD *per USD* is a multiplier; USD *per CAD* is a divisor. The symbols alone are not enough. The appropriate rate date might be valuation, settlement or reporting date, depending on the research question. Those dates agreeing on a quiet weekday can conceal a mistake that becomes obvious over a weekend.

The [Bank of Canada example](https://github.com/hpoenixf/fundlix-data/blob/v1.3.0/README.zh-CN.md) identifies the daily reference rate and links to the [official Valet documentation](https://www.bankofcanada.ca/valet-api-how-to/). A reference rate is not a retail execution price, a fund NAV or a record of an individual's spreads and fees. State “translated at this reference rate for display” rather than “this amount was redeemable in your account.”

For a second exercise, take a monthly consumer price *index*. An index level is not an inflation rate. A year-over-year comparison needs the corresponding period last year; a monthly change needs the preceding month on the same adjustment basis. The [reader contract](https://github.com/hpoenixf/fundlix-data/blob/v1.3.0/API.md) doesn't substitute an annual average or a percentage change for a missing monthly level. A missing month can lie outside the public rolling window. If you have only the current index, you can describe the level, not invent the missing denominator.

Both exercises make good contributions. Reverse the rate convention in a fixture: either transform explicitly or reject the unqualified conversion. Remove the comparison period from a price-index fixture: the report must not print a growth rate. Ask another reader to identify what is observed, what was compared and what is unknown. If they cannot, the first fix may be a label, not a new data subscription. Currency translation, purchasing-power adjustment and asset performance are different operations, especially in a long-term plan.

## Read the report back before comparing sources

Start at 4.31% in the HTML and find the same run’s JSON evidence. Check the value, `2025-01-03`, `percent`, the effective-day basis, and attribution to the New York Fed. Then check that the evidence retains the second day as missing and the chart has no second point. If the outputs disagree, locate the divergence in the source response, mapping, calculation, or rendering rather than just editing the HTML. The [original endpoint](https://markets.newyorkfed.org/api/rates/secured/sofr/search.json?startDate=2025-01-03&endDate=2025-01-04) is useful for checking attribution, but a fresh request shows what the source returns today. It need not reproduce a response from a past run.

Before adding a second source, check that the two numbers are comparable. A forward-adjusted close and an unadjusted close are both labeled “close” but can legitimately differ. Align the instrument and share class, currency, unit, adjustment basis, trading calendar, and publication date. If aligned observations still disagree, keep both records and references, and explain which one you selected and why. Averaging away discrepancies or silently filling one provider’s gap with another’s value makes the decision impossible to review. The [Data 1.3.0 release notes](https://github.com/hpoenixf/fundlix-data/releases/tag/v1.3.0) make this price-basis distinction explicit.

For continuous integration, regression testing, or replaying an existing report, prefer synthetic fixtures or authorized frozen inputs. A layout test does not need to contact a provider. Nor should missing permission or a historical cutoff be solved by turning on a live connector at the last minute. Go online when the question requires checking the source, access is authorized, and the report can distinguish missing data from failure.

The [public host acceptance record](https://github.com/hpoenixf/fundlix/issues/553#issuecomment-7866396061) covers one fixed commit, one Data version, and two New York Fed dates. No model was called and no model filled the gap. The record does not validate other providers. The later product release is a separate claim with its own release notes. Its useful result is narrower: readers need not trust the entire agent to check one number. Its date, unit, and source give them a route back.

## Follow a disputed sentence backwards

A pipeline diagram runs from fetch to mapping to calculation to report. A reader's bug report runs the other way: “Why doesn't this chart match what I see?” Start at the specific claim, locate the computation, its observations and their sources, then decide whether a new fetch is warranted. Changing the provider adapter to fix a presentation-layer unit label can quietly break other reports.

![Trace the exact value, not just the provider。① Claim: Set entity, time, units and precision；② Calculation: Record formula, inputs and gaps；③ Observation: Locate source, time and revision](../../visuals/fundlix-data-source-to-report-panorama/data-evidence.en.svg)

[View full figure 6](../../visuals/fundlix-data-source-to-report-panorama/data-evidence.en.svg)

As an arithmetic illustration, suppose we compare 4.31% with a *fictional* 4.21% on an otherwise identical basis. The difference is 0.10 percentage points, or ten basis points. It is not a ten-percent price gain. The first number happens to equal the historical SOFR observation; the second is invented for the unit exercise and does not acquire the first number's provenance. Retain units, dates, inputs and the calculation, not only the final phrase “ten basis points.”

A filing citation similarly doesn't, by itself, establish profit growth. Verify entity, periods, year-on-year versus quarter-on-quarter, currency, accounting scope, and forecast versus realized result. One period can establish a level without establishing growth. A division's figure should not replace consolidated results because it is closer to a keyword. These are the reasons a language model's explanation belongs *after* fact and comparison contracts, and why evaluation should examine the claim as well as the source identifier.

Correct at the level where the error arose. A revised disclosure produces a later source version and possibly a recalculated report. A bad unit mapping requires an adapter fix and a search for affected outputs. A formula error doesn't require rewriting observations. Ambiguous wording may only require better prose. A reader who helps locate the fault has given the product more than another chart would.

## Where does a fund report start to say too much?

Compare a fictional off-exchange fund with its target ETF without asking anyone for a private account. Identify the fund, share class and accounting currency. Decide whether the question concerns NAV movement or holdings from a particular reporting period. Agree whether public partial holdings suffice or whether the requested claim requires the whole portfolio. Similar fund names do not establish identical fees, cash flows or returns.

If the disclosure lists top holdings only, the evidence supports “A and B both appear among the disclosed top holdings.” It doesn't support “the rest of both portfolios is diversified.” Estimating a particular user's realized performance would require quantities, cash flows, fees and suitable valuations. A weaker statement that can be supported is often more valuable than a complete-looking one that cannot.

Completeness isn't a row count. Twenty rows may be the first page of fifty, the full extent of a licensed entitlement or the entire disclosure. Without known totals, pagination or truncation evidence, say “twenty visible items examined; total coverage unknown.” A sensible evaluation negative would prohibit claiming complete holdings when material truncation is unresolved. That's a design requirement, not a claim that every current adapter exposes an upstream total.

For wealth and life planning, keep observations, user inputs and scenarios distinct. Historical FX may have a source. Future FX is an assumption. Published NAV can explain a historical period; it doesn't automatically become a forward return assumption. A reliable data package doesn't solve forecasting. It helps the planning layer avoid presenting a scenario as a market fact.

## Contribute without installing the host; verify host adoption separately

A contributor changing a date mapping should not have to install the whole workbench, database and model account. A report-display change should not require revalidating every licensed provider. A standalone package makes the boundary testable: first use permitted fixtures in a clean project, then test the host's pinned package, authorized source, observed result and missingness in the report. State what each check proves.

The [public roadmap](https://github.com/hpoenixf/fundlix/issues/481) defines maturity more concretely than repository count: at least three entitled and actually verified sources, two comparable sources checked on one metric, and one genuine Fundlix consumption path. Independent installation, public types and failure behavior should be reproducible. Start with one verifiable number, demonstrate the value of a second source, then expand markets or look-through. These are acceptance objectives, not blanket certification of every vendor in a menu.

A good external task supplies the metric definition, a redistributable synthetic positive, a counterexample, expected output and an official source. A contributor can implement mapping or documentation without production access. A legitimate entitlement holder can independently perform an appropriately limited real-source check, recording its scope and omissions. Open-source software licensing does not transfer rights in market data, and passing a fixture is not vendor acceptance.

For an ordinary contribution, keep the entry cost proportional: install once, run an offline positive and a no-network negative, confirm what a user sees. Add a real-source check only where it addresses a different claim. Outside contributors shouldn't need a maintainer's secret working directory to reproduce the basic workflow.

## Today, next and further ahead require different promises

Today there is a versioned package, a no-model example, explicit contracts for supported metrics and dates, and an honest representation of missing values. Individual source readers specify entitlement and scope. Read the [Fundlix v1.5.0 release](https://github.com/hpoenixf/fundlix/releases/tag/v1.5.0) separately from provider acceptance. “Can I use this?” needs a concrete answer: which input, reader, entitlement, date range and output?

The next valuable step is a genuine comparison: one verified fund and share class, one valuation date, one unit NAV definition, and the manager's disclosure as an independent reference. Obtain observations from two authorized sources. Keep basis, currency, disclosure constraints and identity strength. If they disagree, show both and investigate rounding, availability and object identity; don't average the dispute away. Return that evidence to an actual Fundlix report a reader can trace.

Later build a coverage map whose columns are research objects, not logos: traded prices, off-exchange NAV, rates, FX, filings, holdings. Its rows distinguish offline demo, documented reader, entitlement, scoped real acquisition, independent comparison and host readback. Date the evidence. Access rules and rolling windows can change, so “previously verified; requires recheck” must be a legitimate status. A map that can't show uncertainty is advertising.

The longer-term ambition is to preserve research context across models and tools. A model change shouldn't alter a metric definition. A user should be able to take authorized research records and their provenance elsewhere. A source switch should reveal which histories remain comparable. Versioning, licensing, privacy and retention matter as much as connector count. Installing an open-source package cannot grant every user access to every market history.

## An outside reader's first experiment

Use the [versioned guide](https://github.com/hpoenixf/fundlix-data/blob/v1.3.0/README.zh-CN.md) to install the specified release and run the default fixture. Find the synthetic label, distinguish same-day NAV from close, and locate a missing day. Then choose an official public series, read its metric and date definitions and, if you want a real lookup, explicitly enable that narrow source. Write four lines: input, date, observed result, original source. With network access off, can you still explain the chart point from authorized retained material? A missing link in that explanation is the next thing to fix.

A prompt for an assistant can be equally short: “Start offline. Name the subject, metric and day. Only use a live source I authorize. Don't ask me to paste a secret. If the day isn't available, explain what is missing. Give me an original source I can inspect, not just a chart.” This permits setup and transformation; it doesn't grant permission to subscribe, broaden entitlements or silently substitute an unrelated dataset.

“This version retrieved this sourced rate for this effective day” is reproducible and falsifiable. “This system always has complete, comparable data” is not established by the same run. Even a failed demo can establish something useful when the source is unreachable and the software refuses to invent a result. The achievement isn't 4.31%. It is the unfilled Saturday beside it and a chain a reader can follow: what was asked, what the source said, what may be calculated, and where the evidence stops.
