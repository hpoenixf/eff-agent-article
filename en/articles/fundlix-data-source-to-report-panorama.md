---
title: "Where Did 4.31% Come From? Fundlix Data, from Source to Report"
description: "Follow a real New York Fed SOFR lookup through installation, explicit network access, data normalization, missing observations, report evidence, and offline replay."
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

## Installed does not mean allowed to go online

Fundlix Data ships independently. Fundlix still owns the research session and the report. Data talks to the source, identifies the metric, and returns a standardized observation. The host decides which source to expose, what can enter a calculation, and how to present the result. Each side can be tested independently: writing a provider adapter does not require bringing up the whole workbench, and editing the report layout does not require changing an upstream request.

A clean `npm ci --ignore-scripts` on [Fundlix commit `73a49de`](https://github.com/hpoenixf/fundlix/commit/73a49dede0046aff45aaa2385e80d4cc5af53802) installed the locked [`@fundlix/data` 1.3.0](https://github.com/hpoenixf/fundlix-data/releases/tag/v1.3.0), and both CLI entry points were usable. “Optional dependency” does not mean “absent by default.” It was installed normally. A separate `npm ci --omit=optional` test confirmed that the host’s built-in **offline Data Bridge** could still read a synthetic fixture. It did not establish that the rest of the app works without the dependency.

Even when installed, SOFR was not discoverable by default. For the local data session, the operator explicitly enabled `--public-sofr`. This allowed the installed Data MCP tool process to read the designated public endpoint. The endpoint requires no API key, but it still requires network access and the host’s permission. Enabling it does not enable other sources. The [Data 1.3.0 MCP documentation](https://github.com/hpoenixf/fundlix-data/blob/v1.3.0/MCP.md) distinguishes bundled samples, local data explicitly supplied by the caller, and the opt-in public SOFR dataset.

## A number needs a date, a unit, and a basis

The session picked dataset `reference-rates.sofr` and metric `rates.sofr`, then queried `2025-01-03` and `2025-01-04` separately. The tool returned structured output. The host read a declared field mapping rather than extracting numbers from prose or silently taking a row for another date. The [host connector specification](https://github.com/hpoenixf/fundlix/blob/73a49dede0046aff45aaa2385e80d4cc5af53802/docs/data-connectors.md) distinguishes structured output, display text that cannot be used for calculations, and field or date mismatches.

| What to check | What it means here |
| --- | --- |
| Value, unit, basis | The decimal value is `4.31`, the unit is `percent`, and the basis is `effective-day`. The report shows 4.31%. If a formula expects a proportion, convert explicitly to 0.0431. |
| Observation, publication, retrieval | Observation date says which day the rate belongs to. Publication date says when it could be known. Retrieval time says when the program read it. None can stand in for another. |
| Information cutoff | `knownBy: null` looks up a historical effective date without reconstructing the information available then. Set a cutoff for a point-in-time exercise; the MCP contract excludes observations with a later or unknown publication date. |
| Source identity | Keep the provider, original reference, and evidence for its identity. A provider name typed into a local file is not a response actually retrieved from that provider. |

If the question is what was known **on** January 3, finding a rate dated January 3 in a later request does not show it was already public that day. Conversely, a task that asks only for the effective-date observation should not acquire an unstated cutoff and then treat a filtered value as a stopped publication. Set the date semantics before retrieving the data.

## A Saturday gap is not a disconnected network

The source responded successfully but had no record for the requested Saturday. That is `missing`: the observation is `null`, the HTML report does not plot a point, and a calculation that requires that day has no input. A timeout, network error, or unexpected response shape does not establish that the source has no record. Treat that as retrieval failure. There is a third case: an observation eventually exists but falls outside the information cutoff. Each can look blank to a reader, but each calls for a different decision.

First ask whether you received a valid response. Next, check for the exact date. Finally, apply the cutoff. If the network failed, an authorized retry with the original query is a new retrieval attempt. If the source really has no record that day, rerunning the request is not grounds for plotting a value. If an upstream field changed, repair the mapping and test it against a fixture instead of turning the mismatch into an absent observation. A visible gap is easier to explain than a silently edited series.

## Read the report back before comparing sources

Start at 4.31% in the HTML and find the same run’s JSON evidence. Check the value, `2025-01-03`, `percent`, the effective-day basis, and attribution to the New York Fed. Then check that the evidence retains the second day as missing and the chart has no second point. If the outputs disagree, locate the divergence in the source response, mapping, calculation, or rendering rather than just editing the HTML. The [original endpoint](https://markets.newyorkfed.org/api/rates/secured/sofr/search.json?startDate=2025-01-03&endDate=2025-01-04) is useful for checking attribution, but a fresh request shows what the source returns today. It need not reproduce a response from a past run.

Before adding a second source, check that the two numbers are comparable. A forward-adjusted close and an unadjusted close are both labeled “close” but can legitimately differ. Align the instrument and share class, currency, unit, adjustment basis, trading calendar, and publication date. If aligned observations still disagree, keep both records and references, and explain which one you selected and why. Averaging away discrepancies or silently filling one provider’s gap with another’s value makes the decision impossible to review. The [Data 1.3.0 release notes](https://github.com/hpoenixf/fundlix-data/releases/tag/v1.3.0) make this price-basis distinction explicit.

For continuous integration, regression testing, or replaying an existing report, prefer synthetic fixtures or authorized frozen inputs. A layout test does not need to contact a provider. Nor should missing permission or a historical cutoff be solved by turning on a live connector at the last minute. Go online when the question requires checking the source, access is authorized, and the report can distinguish missing data from failure.

The [public host acceptance record](https://github.com/hpoenixf/fundlix/issues/553#issuecomment-7866396061) covers one fixed commit, one Data version, and two New York Fed dates. No model was called and no model filled the gap. This is integration evidence, not proof that Fundlix 1.5 shipped or that other providers passed acceptance. Its useful result is narrower: readers need not trust the entire agent to check one number. Its date, unit, and source give them a route back.
