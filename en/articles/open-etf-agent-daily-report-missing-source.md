---
title: "One Source Won’t Open. Can the Agent Still Write the Brief?"
description: Two earnings releases open and a third link does not. Work through which claims survive, then try an offline Fundlix test that keeps evidence from successful reads.
readingBrief:
  takeaways:
    - "Search results point to things worth checking. Claims need material you actually read, with matching periods and definitions."
    - "A missing link does not erase an independently verified fact or prove that a company made no disclosure."
    - "Two good sources and one bad address are enough to test whether a research run keeps the evidence it already has."
  appliesTo:
    - "Readers who use AI-written briefs and want to know what a source actually establishes."
  notFor:
    - "Recommendations on real investments or comparisons of current company results."
---

# One Source Won’t Open. Can the Agent Still Write the Brief?

An agent reads a company’s quarterly earnings release and the release for the same quarter last year. A third link, an interview about why profits rose, does not open. What would you want in tomorrow morning’s brief?

“Web retrieval failed; analysis incomplete” tells you about the machinery. “A new product drove profits higher” sounds more useful but may be fiction. **Keep what the releases establish; drop the explanation that depends on the interview.** You need not throw out the entire brief or publish every sentence unchanged.

## What can three leads establish?

Consider a fictional company. All three search results mention profit, but they do different work:

| Lead | What you actually have | What it supports |
| --- | --- | --- |
| This quarter’s company release | Second-quarter operating profit of 1.2 billion yuan | A level for the current quarter |
| Last year’s release | Operating profit of 1.0 billion yuan for the same quarter, with matching currency, reporting perimeter and accounting definition | A like-for-like year-over-year comparison |
| A search snippet for an interview | A headline mentions a product launch; the full interview is unverified | A lead to pursue, not the product’s contribution to growth |

Two reported numbers establish a third: the increase was 0.2 billion yuan, or 20% of last year’s figure. Neither release attributes the increase to a product. **Getting the arithmetic right buys you no extra evidence about cause.**

A usable brief might say: “Second-quarter operating profit rose 20%, from 1.0 to 1.2 billion yuan. To tell whether the new product accounts for most of the increase, we would need a revenue or gross-profit breakdown by product.” In a real report, link both releases beside the first sentence. The second tells the reader what to look for. The company and figures here are invented.

## “I didn’t find it” is different from “they didn’t disclose it”

Ask which sentence would change if the missing material turned up.

- If the interview merely repeats the profit figure in the release, cite the release. The reader does not need an account of the broken link.
- If the interview is your only basis for saying “the new product drove more than half of the increase,” drop the percentage. The year-over-year change has independent support.
- If an actual earnings-call transcript says management declined to give a breakdown, you can report that they declined **on that call**. A table without a product breakdown only establishes what that table contains.

Engineers need to know where a request failed and whether it was dispatched. Readers need to know which conclusions hold. If the missing source is the only basis for the central claim, say that the available figures do not establish whether profitability improved. Hiding technical noise is not a reason to hide material uncertainty.

## Try it: does a bad address erase two good reads?

[A test pinned to Fundlix v1.0.10](https://github.com/hpoenixf/open-etf-agent/blob/v1.0.10/test/daily-web-url-refusal.test.mjs) asks a narrower, testable question. After one search, the agent requests three pages. Two return synthetic evidence; the third address is malformed and is rejected before dispatch. Does the next model turn still receive the two successful reads? Can a restarted service reopen the same saved answer without generating it again?

From a fresh checkout of v1.0.10, use Node 26 (26.8.1 or later within that major release):

```sh
npm ci
node --test --test-name-pattern='Daily Watch keeps settled' test/daily-web-url-refusal.test.mjs
```

The test uses no paid model and fetches no real financial report. It checks the two successful reads, the rejected address and the original text after restart. It does **not** prove that every network failure can safely be ignored, or that the brief was well written: the model’s reply is scripted. For editorial quality, go back to the table and match each sentence to the material that supports it.

The next time a brief lists a dozen sources, pick its strongest causal claim. Open the reference next to it. Does the source establish what happened, or does it also explain why? If it establishes only the former, the best edit may be to stop the sentence halfway.

Further reading: [From web search to reading the source](./021-agent-web-research-from-search-to-deep-reading.md) and [Why a finished brief is not an invitation to resend the email](./agent-app-email-delivery.md#the-daily-brief-is-ready-why-not-just-send-the-email-again).
