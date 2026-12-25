---
title: "Designing Half-Hour Agent Research: From Ordinary Research to Reliable Delivery (consolidated)"
search: false
outline: false
---

<script setup>
import { onMounted } from 'vue'
import { withBase } from 'vitepress'
onMounted(() => {
  window.location.replace(withBase("/en/articles/agent-long-horizon-research-panorama") + (window.location.hash || "#designing-half-hour-agent-research-from-ordinary-research-to-reliable-delivery"))
})
</script>

# Designing Half-Hour Agent Research: From Ordinary Research to Reliable Delivery (consolidated)

This article was consolidated into one current primary reading. Old bookmarks open the matching section; if automatic forwarding is disabled, use the links below.

[Read the receiving article](agent-long-horizon-research-panorama.md)

<span id="designing-half-hour-agent-research-from-ordinary-research-to-reliable-delivery"></span>

[Designing Half-Hour Agent Research: From Ordinary Research to Reliable Delivery](agent-long-horizon-research-panorama.md#designing-half-hour-agent-research-from-ordinary-research-to-reliable-delivery)

<span id="_1-what-changes-from-ordinary-to-long-running-research"></span>

[1. What changes from ordinary to long-running research?](agent-long-horizon-research-panorama.md#_1-what-changes-from-ordinary-to-long-running-research)

<span id="_2-define-the-deliverable-then-assemble-the-architecture"></span>

[2. Define the deliverable, then assemble the architecture](agent-long-horizon-research-panorama.md#_2-define-the-deliverable-then-assemble-the-architecture)

<span id="begin-with-three-existing-integration-seams"></span>

[Begin with three existing integration seams](agent-long-horizon-research-panorama.md#begin-with-three-existing-integration-seams)

<span id="_3-how-does-the-loop-advance—and-recognize-an-opportunity-to-finish"></span>

[3. How does the loop advance—and recognize an opportunity to finish?](agent-long-horizon-research-panorama.md#_3-how-does-the-loop-advance—and-recognize-an-opportunity-to-finish)

<span id="represent-next-steps-as-revisable-research-questions"></span>

[Represent next steps as revisable research questions](agent-long-horizon-research-panorama.md#represent-next-steps-as-revisable-research-questions)

<span id="hand-off-a-new-requirement-while-a-request-is-running"></span>

[Hand off a new requirement while a request is running](agent-long-horizon-research-panorama.md#hand-off-a-new-requirement-while-a-request-is-running)

<span id="delegate-independent-questions-retain-synthesis-in-the-main-model"></span>

[Delegate independent questions; retain synthesis in the main model](agent-long-horizon-research-panorama.md#delegate-independent-questions-retain-synthesis-in-the-main-model)

<span id="_4-protect-delivery-with-explicit-budgets-and-finalization-reserves"></span>

[4. Protect delivery with explicit budgets and finalization reserves](agent-long-horizon-research-panorama.md#_4-protect-delivery-with-explicit-budgets-and-finalization-reserves)

<span id="integrate-accounting-first-then-exercise-finalization"></span>

[Integrate accounting first, then exercise finalization](agent-long-horizon-research-panorama.md#integrate-accounting-first-then-exercise-finalization)

<span id="_5-manage-material-and-process-history-to-preserve-direction"></span>

[5. Manage material and process history to preserve direction](agent-long-horizon-research-panorama.md#_5-manage-material-and-process-history-to-preserve-direction)

<span id="externalize-material-without-emptying-the-working-desk"></span>

[Externalize material without emptying the working desk](agent-long-horizon-research-panorama.md#externalize-material-without-emptying-the-working-desk)

<span id="summarize-the-process-preserve-original-facts"></span>

[Summarize the process; preserve original facts](agent-long-horizon-research-panorama.md#summarize-the-process-preserve-original-facts)

<span id="_6-preserve-work-across-interruptions"></span>

[6. Preserve work across interruptions](agent-long-horizon-research-panorama.md#_6-preserve-work-across-interruptions)

<span id="connect-save-boundaries-and-interruption-exits-separately"></span>

[Connect save boundaries and interruption exits separately](agent-long-horizon-research-panorama.md#connect-save-boundaries-and-interruption-exits-separately)

<span id="keep-history-processing-affordable"></span>

[Keep history processing affordable](agent-long-horizon-research-panorama.md#keep-history-processing-affordable)

<span id="_7-connect-progress-reports-and-limited-finalization"></span>

[7. Connect progress, reports, and limited finalization](agent-long-horizon-research-panorama.md#_7-connect-progress-reports-and-limited-finalization)

<span id="show-current-text-to-the-model-then-revise-by-identity"></span>

[Show current text to the model, then revise by identity](agent-long-horizon-research-panorama.md#show-current-text-to-the-model-then-revise-by-identity)

<span id="keep-optional-observation-off-the-answer-commit-wait-chain"></span>

[Keep optional observation off the answer-commit wait chain](agent-long-horizon-research-panorama.md#keep-optional-observation-off-the-answer-commit-wait-chain)

<span id="what-does-the-system-protect-when-something-goes-wrong"></span>

[What does the system protect when something goes wrong?](agent-long-horizon-research-panorama.md#what-does-the-system-protect-when-something-goes-wrong)

<span id="_8-implement-the-answer-path-first-then-extend-sustained-research"></span>

[8. Implement the answer path first, then extend sustained research](agent-long-horizon-research-panorama.md#_8-implement-the-answer-path-first-then-extend-sustained-research)

<span id="check-revised-reasoning-not-only-revised-numbers"></span>

[Check revised reasoning, not only revised numbers](agent-long-horizon-research-panorama.md#check-revised-reasoning-not-only-revised-numbers)

<span id="engineering-half-hour-agent-research-from-execution-budgets-to-a-complete-report"></span>

[engineering half hour agent research from execution budgets to a complete report](agent-long-horizon-research-panorama.md#engineering-half-hour-agent-research-from-execution-budgets-to-a-complete-report)

<span id="_1-give-research-room-to-work—and-room-to-finish"></span>

[_1 give research room to work—and room to finish](agent-long-horizon-research-panorama.md#_1-give-research-room-to-work—and-room-to-finish)

<span id="exploration-must-leave-an-opportunity-to-write"></span>

[exploration must leave an opportunity to write](agent-long-horizon-research-panorama.md#exploration-must-leave-an-opportunity-to-write)

<span id="a-running-loop-must-actually-adopt-an-approved-upgrade"></span>

[a running loop must actually adopt an approved upgrade](agent-long-horizon-research-panorama.md#a-running-loop-must-actually-adopt-an-approved-upgrade)

<span id="_3-externalize-results-without-emptying-the-working-desk"></span>

[_3 externalize results without emptying the working desk](agent-long-horizon-research-panorama.md#_3-externalize-results-without-emptying-the-working-desk)

<span id="an-attempt-that-made-the-working-set-too-small"></span>

[an attempt that made the working set too small](agent-long-horizon-research-panorama.md#an-attempt-that-made-the-working-set-too-small)

<span id="_4-a-summary-must-reach-the-subsequent-work"></span>

[_4 a summary must reach the subsequent work](agent-long-horizon-research-panorama.md#_4-a-summary-must-reach-the-subsequent-work)

<span id="allow-a-possible-improvement-then-measure-the-actual-one"></span>

[allow a possible improvement then measure the actual one](agent-long-horizon-research-panorama.md#allow-a-possible-improvement-then-measure-the-actual-one)

<span id="how-do-we-know-it-was-used"></span>

[how do we know it was used](agent-long-horizon-research-panorama.md#how-do-we-know-it-was-used)

<span id="_5-keep-the-extended-task-working-on-the-same-question"></span>

[_5 keep the extended task working on the same question](agent-long-horizon-research-panorama.md#_5-keep-the-extended-task-working-on-the-same-question)

<span id="_2-longer-research-also-accumulates-service-side-computation"></span>

[_2 longer research also accumulates service side computation](agent-long-horizon-research-panorama.md#_2-longer-research-also-accumulates-service-side-computation)

<span id="_6-sustained-research-still-needs-a-coherent-report"></span>

[_6 sustained research still needs a coherent report](agent-long-horizon-research-panorama.md#_6-sustained-research-still-needs-a-coherent-report)

<span id="apply-corrections-to-the-section-they-change"></span>

[apply corrections to the section they change](agent-long-horizon-research-panorama.md#apply-corrections-to-the-section-they-change)

<span id="finishing-is-part-of-the-research"></span>

[finishing is part of the research](agent-long-horizon-research-panorama.md#finishing-is-part-of-the-research)

<span id="_7-what-should-you-inspect-in-your-own-agent-first"></span>

[_7 what should you inspect in your own agent first](agent-long-horizon-research-panorama.md#_7-what-should-you-inspect-in-your-own-agent-first)

[Fixed historical full text](https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/en/articles/agent-half-hour-research-engineering-practice.md)
