---
title: "Three Research Cards Don’t Have to Mean Three Image Generations"
description: "Follow two landscape cards and a square card from shared background to publication. Decide when to generate, retrieve or render again."
readingBrief:
  takeaways:
    - "Use the image model for backgrounds. Render fund names, figures, dates and charts from a fixed report revision in code."
    - "Freeze the visual, locale and dimensions for each card; recover one failed stage of one variant instead of rerunning the batch."
    - "A failed download does not prove generation failed. Reconcile a dispatched request with an unknown outcome before assuming it was free."
  appliesTo:
    - "Developers creating covers, multilingual cards or multiple aspect ratios from one report."
  notFor:
    - "Inferring live image quality, provider billing or released product capabilities from a synthetic example."
---

<span id="adding-image-generation-to-an-agent-without-inventing-financial-facts"></span>

# Three Research Cards Don’t Have to Mean Three Image Generations

A briefing needs Chinese and English landscape cards and one English square card. Both landscape cards are ready when the square card’s background download drops. “Regenerate all” might replace two good files and pay for another image. Before retrying anything, separate the parts of the card **allowed to vary** from those that **must stay exact**. This is a synthetic design, not a live provider call.

## Two delivery paths

| Content | Who owns it |
| --- | --- |
| Background, metaphor and composition | The image model can explore alternatives |
| Title, fund name, figures and as-of date | Read from the fixed report revision and typeset in code |
| Charts | Drawn with explicit data and calculation rules |
| Recipients and download access | Publication and authorization, not the image model |

<span id="recovering-only-missing-ai-images-visual-briefs-and-multi-variant-delivery"></span>

## Freeze the visual brief and delivery inputs

Describe “layered paper, muted colors, open space on the right” rather than sending actual holdings or the full report. Explicit user composition takes priority over default style. “No lettering” is a request, not a guarantee: inspect the output. See the [image generation guide](https://developers.openai.com/api/docs/guides/image-generation).

Record the report and visual revisions, locale, final dimensions, mandatory variants, budget and authorization at task creation. A 1200×630 output need not be a generation size the provider supports. The adapter chooses an available size; the renderer owns the final dimensions. If the crop leaves enough room, both landscape cards and even the square card can reuse one background. A genuinely different composition calls for a separate, budgeted generation request.

## One batch, independently recoverable variants

| Card | State | Next action |
| --- | --- | --- |
| Chinese landscape | Ready | Keep the existing file and revision |
| English landscape | Ready | Keep the existing file and revision |
| English square | Background download interrupted | Retrieve the known result and compose this card |

A worker claims only the missing variant. Before committing it, check that the worker still owns this attempt and the input revision is unchanged. If the reader changes the chosen visual, create another revision; a late job must not overwrite it.

<span id="recover-only-the-failed-stage"></span>

## Which stage consumed the time?

If nothing claimed the work, inspect the queue and lease. If **generation was submitted but the outcome is unknown**, reconcile the original provider request. If **a result already exists but retrieval stopped**, retrieve that image again. If fonts or charts failed to render, recompose from the saved background. Track time and attempts by stage, with a separate overall budget. Limit retrieval sources, redirects, size and duration; decode the bytes and check dimensions, keeping signed URLs out of public logs. These failures should not all be labeled “image generation failed.”

## Decide when delivery is complete

If all three variants were promised, keep the previous batch available until the three new files and their download permissions have been checked. If partial display is a supported outcome, name the missing card. A fixed synthetic background is enough to test recovery: interrupt the square download, restart, repair just that card, and verify the landscape files are unchanged and the square figures match the original report. No paid generation is needed for that test. Visual quality and the actual provider bill are separate checks.

The [Fundlix application integration roadmap](https://github.com/hpoenixf/fundlix/blob/d8d4b5d83cad6183878da3ccf01ea866fe8cf101/docs/plan/application-integration-roadmap.md) describes the planned scope, not the result of a live deployment.
