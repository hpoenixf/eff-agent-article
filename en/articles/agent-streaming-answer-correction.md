---
description: "Why can a browser keep typing an obsolete conclusion after a user changes the question? Replay a streaming race and design corrections that survive a reload."
readingBrief:
  takeaways:
    - "Cancellation saves work; committing an answer and rendering it each need their own validity check."
    - "Track which assumptions a draft used separately from the order in which events arrived."
    - "Withdraw incomplete previews and explain changes to published judgments."
  appliesTo:
    - "Teams building clarification, streaming interfaces and history replay for research agents."
  notFor:
    - "A complete production protocol or investment advice."
---

<script setup>
import { withBase } from 'vitepress'
</script>

# When the User Changes Course Mid-Sentence

A research assistant asks me how to compare companies A and B. Am I looking for a short-term rebound or a long-term holding?

I pick the rebound. The card folds up. “Received.”

A line of text starts appearing.

> Over three years, I prefer A.

A button offers to show me A’s earnings forecast for the next three years. Several seconds later the assistant adds a short-term analysis with B in first place.

An evaluator grading the final paragraph might pass the answer. My question is about the first one. **If you got my reply, why did you keep typing?**

This is a constructed example. Let’s make it harder. Every model call follows its instructions perfectly. The server loses no messages. Could this still happen?

Yes. Some text has already left the model and has yet to reach the screen.

## 1. Slow down the last few milliseconds

Imagine a browser that queues incoming text and reveals it one character at a time. This smooths over pauses in the network. Slow down the animation and watch what happens.

| Time | Event | Visible text |
| --- | --- | --- |
| 12.000 s | Browser queues the old draft | Over |
| 12.080 s | Server adopts a one-week horizon and stops the old generation | Over |
| 12.120 s | Browser learns that the change took effect | One week confirmed |
| 12.160 s | A timer drains the old queue | three years, I prefer A. |

The server could have checked the horizon four times by now. A callback scheduled tens of milliseconds ago puts the conclusion on screen.

Try this in the browser console. The array lets us change the order of two events without relying on a network or a clock. Here, `adopted` means the browser has learned that the change took effect.

```js
function play(order, checkVersion) {
  let version = 1
  let screen = "Over "
  const queued = { version: 1, text: "three years, I prefer A." }

  for (const event of order) {
    if (event === "adopted") version = 2
    if (event === "paint" && (!checkVersion || queued.version === version)) {
      screen += queued.text
    }
  }
  return screen
}

console.log(play(["adopted", "paint"], false))
console.log(play(["adopted", "paint"], true))
console.log(play(["paint", "adopted"], true))
```

The first call finishes the obsolete sentence. The second leaves “Over” hanging. The third finishes the sentence again, this time before the confirmation arrives.

What would you do with the fragment? What about the complete comparison someone might already have read?

<figure style="margin:1.6rem auto;max-width:440px">
  <img :src="withBase('/visuals/en/agent-streaming-answer-correction/race.svg')" alt="Two event orders: adoption wins and the old preview is withdrawn; publication wins and the original judgment remains with a correction" loading="lazy" style="display:block;width:100%;height:auto;border-radius:18px" />
  <figcaption style="text-align:center;color:var(--vp-c-text-2);font-size:.88rem;line-height:1.6">Figure 1 | Swap the order of adoption and publication, and history has two different correct outcomes (illustrative) · <a :href="withBase('/visuals/en/agent-streaming-answer-correction/race.svg')">View full size</a></figcaption>
</figure>

Keep those screens in mind. A complete sentence on screen is not automatically published text. If it is clearly labeled as a provisional preview, it can still be withdrawn. The second branch in the figure deliberately commits the judgment before adopting the new condition. String length cannot tell these cases apart.

## 2. What work is worth starting while we wait?

[Durable human interaction](./agent-durable-human-interaction-response-adoption.md) covers how a reply finds its way back to the original research task. The [Fundlix clarification design](https://github.com/hpoenixf/fundlix/blob/d8d4b5d83cad6183878da3ccf01ea866fe8cf101/openspec/changes/owner-chat-clarification/proposal.md) describes a task that can pause, show the original question when reopened and resume after an answer.

Let’s extend that example to an optional question. The waiting window, version checks and interface behavior below are design proposals.

While someone considers a holding period, I would happily collect both companies’ filings. Would I also write a three-year earnings forecast on the chance that they want it?

| Work already done | What survives a change to one week? |
| --- | --- |
| Retrieved each company’s latest filing | Reuse after checking identity, date and access |
| Extracted the next earnings date | Keep the date and check whether it falls within the week |
| Calculated three-year compound profit growth | The number may be accurate. Set it aside for the short-term ranking |
| Ranked the companies by long-term growth | Drop the ranking and check what evidence the week requires |

The third row is easy to miss. An accurate figure can still skew the analysis. Hand the next model the old draft alongside the evidence and it may spend half the answer defending a ranking nobody asked for.

I would collect independent evidence in parallel and defer expensive reasoning until the horizon is clear. Drafting early makes sense when the draft is cheap and likely to be useful.

Suppose retrieval takes 20 seconds and the reply arrives after 15. Independent work makes the inputs available at second 20 instead of second 35. That saves preparation time. With no reply and a 25-second window, the evidence sits ready for five seconds. Waiting has a cost. The window here is illustrative.

“Both filings retrieved” is useful progress. “A has the stronger long-term outlook” leaks a conclusion through the progress display. And when an action requires permission or an unambiguous target, a timer cannot supply either.

## 3. How can a checked draft still be stale?

```ts
if (draft.version === await readVersion(runId)) {
  await publish(draft)
}
```

Insert a user update between the read and the write. A lock around those lines still leaves dozens of chunks after the lock is released. Keeping it until the whole answer is sent could make the user wait for the last word before changing the first assumption.

One design orders condition changes and published text in a single record per run. Each draft carries the version it used. Check that version and record a deliverable part atomically. The sender reads committed records.

```ts
// Adoption, cancellation and publication must all follow the same ordering.
function commitPart(part: Part) {
  return transact(part.runId, run => {
    if (run.stopped || run.version !== part.version) return "discard"
    if (run.waitingForOptionalAnswer) return "hold"
    return run.appendOnce(part.id, part)
  })
}
```

Check held parts again on release. A duplicate part ID must have only one effect: return the recorded result, and report a conflict if the same ID carries different content. Keep network writes outside the transaction so a slow browser cannot block a user update. If sending fails after the transaction, the next model call should not have to regenerate committed text.

These are three different problems. Cancellation during generation saves resources. The commit check decides which content can become an authoritative record. The display check decides what may still appear as the current conclusion. The browser’s [AbortController](https://dom.spec.whatwg.org/#interface-abortcontroller) can notify abort-aware asynchronous operations, but cannot undo business records that already exist or automatically clear an application’s typing queue.

<figure style="margin:1.6rem auto;max-width:440px">
  <img :src="withBase('/visuals/en/agent-streaming-answer-correction/three-gates.svg')" alt="Generation cancellation, authoritative commit and display checks have independent responsibilities; committed records serve history while previews follow current conditions" loading="lazy" style="display:block;width:100%;height:auto;border-radius:18px" />
  <figcaption style="text-align:center;color:var(--vp-c-text-2);font-size:.88rem;line-height:1.6">Figure 2 | Cancellation is only the first defense; commit and display need separate constraints (design illustration) · <a :href="withBase('/visuals/en/agent-streaming-answer-correction/three-gates.svg')">View full size</a></figcaption>
</figure>

**The condition version tells us which question a draft answers. The event sequence tells us what happened first.** Many parts can share a version. After a disconnect the browser needs a position within that stream. Suppose event 41 commits the three-year judgment (condition version 1), event 42 adopts one week (version 2), and event 43 commits the new analysis. If the reconnect delivers event 43 first, do not append it merely because its version is newest: event 42 and its correction relation are still missing. Fill the gap or fetch an authoritative snapshot with a consistent sequence cursor before projecting events again. Deduplicate by event identity; assess applicability by condition version.

For example, SSE’s [Last-Event-ID](https://html.spec.whatwg.org/multipage/server-sent-events.html#the-last-event-id-header) provides a resume position. Retention, replay and gap handling still belong to the application. Reopening a connection is not starting a new task, and the latest version number alone cannot reconstruct its history.

On submission the browser can pause the animation and display “Confirming.” Once adoption is confirmed, discard queued previews from older versions and reject late arrivals. A receipt saying the request was stored cannot justify “Reanalyzing for one week.”

The server can stop committing old drafts after adoption. Each browser can stop playing old previews once it learns about the change. Two devices may learn about it at different times.

## 4. What should happen to “Over”?

Give provisional previews and published text distinct behavior. For conclusions sensitive to the user’s answer, consider releasing complete sentences or short paragraphs. A typing animation can still reveal a preview if the interface can replace it explicitly.

**If only “Over” is visible**, withdraw the fragment and show “Now comparing the next week.” There is no need to explain a ranking that never appeared.

**If “I prefer A” was already committed as published text**, keep it regardless of whether the screen displayed it in full, label its original horizon and explain the change. If it was only a provisional preview, it can be withdrawn even if someone might have seen it. Do not assume that nobody did.

> I ranked A first based on earnings growth over three years. You plan to hold for a week. That growth tells us little about what might happen during those days.
>
> I’ll check confirmed events for both companies this week and recent trading activity. If the evidence cannot distinguish them, I’ll leave them unranked.

A correction need not flip A to B. A more precise question can expose how little evidence we have.

A server knows what it sent. Even a browser paint acknowledgment cannot prove that someone read it. I would keep every formally published judgment in history with its correction. For previews that may have appeared, “The earlier analysis used three years” avoids guessing what someone saw.

If every character is already a permanent record, calling the whole paragraph a preview after the fact breaks that promise. Mark the fragment as interrupted or wait for a period before committing it.

Choose the delivery granularity for the task. For ordinary chat or short copy independent of mutable assumptions, cancelling and restarting the request is often enough. Structured conclusions, costly tool evidence or long research that allows amendments benefit more from sentence- or paragraph-level commits and versioned projections. The first deliverable sentence may arrive slightly later, and the server must retain more state and check ordering. A compromise is to show genuine condition-independent progress immediately, deferring only conditional judgments to a safe delivery boundary.

## 5. The last tenth of a second

The user taps “one week” at 24.9 seconds. The server handles the request at 25.1. Is the card still open? Should the words still count?

Use the server’s atomic acceptance time. Only submissions strictly before the deadline qualify. At the deadline the card expires. Silence leaves the horizon unknown. Compare scenarios or explain what is missing.

| Situation | Interface behavior |
| --- | --- |
| The card expires mid-sentence | Preserve editable text without sending it or overwriting the main composer |
| An explicit submission is definitively rejected for expiry | If the task remains active, handle it once as a normal amendment with the same submission identity |
| The connection drops after submission | Check the receipt first, then retry with the same ID if needed |
| Another tab answered or the user stopped work | Show the actual state. Never silently turn a conflict or cancellation into a new message |

[Fundlix checks for an existing receipt](https://github.com/hpoenixf/fundlix/blob/d8d4b5d83cad6183878da3ccf01ea866fe8cf101/src/gui-host/owner-clarification.mts) before asking whether the question is still waiting. Reverse those checks and a successful reply followed by a lost acknowledgment can look like a failure. The retry sees only a closed question.

A card identifies its task. With “I’ll only hold for a week,” the model can use the conversation to infer where the message belongs. “What about the other company?” may warrant a question. Keep the current research intact while resolving ambiguity.

## 6. Why did the answer end twice?

Remember the earnings forecast button? The first model call produced suggested questions. The interface displayed them. Then another analysis appeared underneath. The reader got an invitation to leave halfway through the article.

Keep suggestions provisional. Clear them when another analysis starts, even if the condition version stays the same. A one-week analysis might first examine filings and then trading data. The first pass’s suggestions do not belong to the second simply because both used the same horizon. Bind candidate suggestions to the run, the condition version and the analysis pass. At completion, check for accepted amendments still awaiting processing and commit at most the last valid group with the final state. If the last pass has no suggestions, show none.

Apply the same rule to titles, conclusion-bearing progress, interpretations of sources and actionable cards. Protecting the body alone lets old rankings and recommendations escape through another component. The original filing can appear independently; “this filing supports ranking A first” is an interpretation tied to the old assumption and does not inherit current validity.

This also settles a race at completion. An amendment accepted first must be handled before closing. If completion wins, an explicitly sent message can start a linked turn. Rebuild the answer, corrections and suggestions from the same committed record after reload.

## 7. Stop the test on the frame that failed

If I could add one regression test, I would pick the timer.

Have a fake model reliably produce “three years, I prefer A.” Wait for the browser to receive the text and hold the paint callback. Submit “one week,” wait for confirmation that it took effect, then release the old animation. Disconnect, reconnect and reload.

Inspect three records.

1. The model input adopts the week once. Reusable filings remain available. The unpublished ranking stays out.
2. The render trace never shows the stale ranking after adoption reaches the browser, even for a frame.
3. The restored conversation contains neither a reactivated expired card nor the old forecast button.

Now swap two events. Publish and show the complete ranking before submitting “one week.” This time the test should require a trace of the earlier judgment and an explanation of why it no longer applies.

Both tests could end with exactly the same short-term analysis. They demand different assertions about the path to it. Add two counterexamples: let an old suggestion arrive after the next pass finishes under the same condition version, and check that it is not selected; deliver event 43 before missing event 42 and check that gap recovery restores the same history as an uninterrupted client.

These are public design cases awaiting implementation, not a claim of an already deployed Fundlix feature. The work is tracked separately as [research conditions and delivery control](https://github.com/hpoenixf/fundlix/issues/992), [clarification and mid-turn submission identity](https://github.com/hpoenixf/fundlix/issues/993), and [UI projection and replay](https://github.com/hpoenixf/fundlix/issues/994). Readers can use the same opposing event orders in regression tests even without Fundlix.

Frontend engineers already deal with cancellation, stale responses, unmounted components and animation queues. Streaming agents give us one more question to ask.

**When this text finally reaches the screen, is the user still asking the question that produced it?**
