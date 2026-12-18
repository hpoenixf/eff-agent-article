---
description: "An 8:00 research brief missed a 7:59 announcement. A replay with 13 simulated entries shows how the order of collection, deduplication and filtering determines what an agent gets to read."
readingBrief:
  takeaways:
    - "Taking the newest entries before applying the cutoff can push the only eligible item out of the sample."
    - "A collector serving one brief can filter by time first. A shared archive needs to accommodate the different windows its readers will query."
    - "Tell the model whether it has a link, a summary or the original text so it can judge what else the reader’s question requires."
    - "An earlier report may be too old to count as news and still be essential to a comparison."
  appliesTo:
    - "Building a collection pipeline for a web-connected agent or investigating why a briefing missed a published item."
  notFor:
    - "Comparing search providers’ coverage or grading the quality of live investment briefs."
---

# What Should We Do Before an Agent Starts Reasoning?

Suppose your 8:00 morning research brief missed an announcement published at 7:59. Where would you start looking?

I’d probably pull up the model’s conversation log. Did it find the announcement? Read it and decide it was unimportant? Cut it at the last minute to squeeze the brief down to five items?

I tried a smaller version of the problem. I gave the software 13 entries, 12 of them published after the cutoff. It didn’t even have to decide which item mattered most. Only one qualified.

It came back empty-handed.

I ran this offline experiment with two pieces of code from Fundlix. I made up the announcements and used the project’s actual filtering logic. No language model was involved. The interesting part was that **the code responsible for checking publication times made the right call on every single item it received.**

## Where did the 7:59 announcement go?

The brief covers news through 8:00 a.m. Beijing time. At 8:15, the collector reads a simulated Federal Reserve RSS feed containing one announcement from 7:59 and one new item every minute from 8:01 through 8:12.

The collector has a straightforward job. It normalizes the links and timestamps, sorts the items from newest to oldest, and keeps the latest 12 for other tasks to use.

The briefing code knows the cutoff the reader requested. It checks each publication time, excludes items outside the reporting window, and picks up to three eligible publisher summaries to pass to the model.

The collector kept exactly the 12 entries published after eight. The briefing code correctly discarded all 12. The one announcement that qualified had already finished in 13th place.

Looking only at the briefing logs, you might suspect the time filter was too strict. Moving the cutoff to 8:15 would certainly give you something to write about. But anyone using that brief to review a decision made at eight would now be looking at news that hadn’t been published yet.

So I’d start with a different question. **When the system first discarded an item, did the code making that decision know what the reader had asked for?**

## Change one of the 13 entries and try again

A small [deduplication fix](https://github.com/hpoenixf/fundlix/pull/349) inspired this experiment. Imagine two links to the same announcement. One ends in `#official`. One timestamp reads 8:11 Beijing time, the other 00:11 UTC. The old collector gave the announcement two slots. The updated collector strips the page fragment, normalizes both timestamps to the same time zone, then deduplicates on the URL and publication time together.

I replaced the 8:12 item with a second copy of the 8:11 item, keeping the total at 13. I ran both samples through the old and new collectors and passed each result to the same briefing function.

| The 12 entries after 8:00 | Before the fix | After the fix |
| --- | --- | --- |
| 11 distinct items and one duplicate | None qualify | The 7:59 item qualifies |
| 12 distinct items | None qualify | None qualify |

<BriefCutoffDemo english />

The fix freed up a slot. But as soon as the publisher issued one more genuinely new item, the 7:59 announcement disappeared again. **The busier the feed gets, the easier it is to miss earlier news when reconstructing an old brief.**

For a collector serving just one brief, I’d apply that brief’s time window first, deduplicate, then take the latest 12. Later announcements would no longer use up slots for this edition. That only works if the collector can still retrieve the original 7:59 entry.

What if a morning brief, a midday brief and an on-demand assistant share the same snapshot? If the morning cutoff removes everything published later, where will the midday brief get its material? I’d consider keeping a longer history and letting each task query its own window. That costs storage and requires checking what the source allows us to retain and for how long.

With only 13 entries, why not let the model read them all? For a one-off question, I’d happily do that if I could share everything with the model. The problem arises when several tasks reuse the same 12-entry snapshot. Even a model with room for a million characters can read only the slice the collector saved.

## Why subscribe to official feeds when we already have search?

If the agent missed an announcement, why not ask it to search again?

For a question like “How did the market react to today’s speech?” I’d start with search myself. Commentary is scattered across many publications. A fixed list of websites could exclude the very differences of opinion I want to hear.

But if I ask every day which speeches the Fed published over a given period, I already know the publisher and the type of document. I’d go straight to its list of releases. Search can find a speech that drew a great deal of attention. The top few results tell me very little about which speeches attracted hardly any.

Official feeds have limits too. All 13 entries in the experiment used URLs that met the rules for official sources. We still took the wrong slice. Reading the latest 12 entries each time gives us no grounds to say those were the only announcements that day.

When a section comes back empty, I want the software to distinguish two cases.

In one, search turns up several syndicated copies but we can’t read any of them. Trying another route to the publisher’s original page makes sense. In the other, even the oldest item we have is newer than the cutoff. If the collector saved only the most recent batch, we should look further back for item 13. Rephrasing “latest news” a few times may bring us the same batch all over again.

Fundlix’s [backup search implementation](https://github.com/hpoenixf/fundlix/blob/29915cc8f1eb7ace73220554c7d67e54d50318fb/src/schedule/backup-discovery.mts) limits the first kind of recovery. It considers one extra lookup once the official search has finished, an initial read has failed, and no qualifying material remains. Permission and budget must still be available. By default, it returns the publisher and a link to check next. Using an excerpt requires further checks on usage rights and the original publication time.

The evidence here covers an offline simulation of backup search. The complete path from a live backup query to a reader receiving the brief remains unverified.

## What should the model decide once the filters have run?

Let’s get the 7:59 announcement back and take the exercise one step further.

Imagine it came with this fictional publisher summary.

> The committee released its small-business financing survey. Responding banks reported tightening approval standards for some loans.

The brief could say, “According to the committee’s survey summary, responding banks reported tightening approval standards for some loans.” Before writing the headline “Small businesses are finding it harder to borrow,” I’d open the original report.

A few words are doing a lot of work here. **Which products does “some loans” cover? Did standards tighten compared with last month or last year?** It’s also possible that banks tightened their criteria while the actual approval rate held steady. The reader cares about how hard it is to get a loan. The survey may only have asked banks whether they changed their rules.

Labeling the source “official, highly trustworthy” won’t answer those questions. At the other extreme, discarding everything without a full-text read would cost us even the first, clearly attributed sentence.

I’d give the model the publisher, the publication time and what we actually retrieved, distinguishing a link from a publisher summary or text we read in the original. For exact figures and disputed claims, I’d require a check against the original. The model can then reason about the gap between the reader’s question and the wording of the source. Would it help most to find the questionnaire, the previous survey or loan approval data?

Change the question and the division of work becomes clearer. For “What was published today?” the summary already helps. For “Have financing conditions worsened since the last survey?” the previous report falls well outside today’s news window, yet we need it to answer.

**Yesterday’s report can be too old to count as news and still be the right baseline for today’s comparison.** I’d apply the date restriction when selecting the day’s news. The model can still follow a separate lead back to the previous survey.

## The next time a brief misses a story

I’d start with a small test. Pick one item that clearly belongs in the brief. Hold the question and the cutoff constant, add several items published after the cutoff, then replace one of them with a duplicate. Does the original item survive?

A few observations along the way are enough. Did the collector see it? Where did it rank before the list was trimmed? Did it survive the time filter? Which passage actually reached the model? Find the point where it disappeared and check what information was available when that decision was made.

To reproduce the opening example, compare the [RSS collector](https://github.com/hpoenixf/fundlix/blob/29915cc8f1eb7ace73220554c7d67e54d50318fb/scripts/daily-official-fed-snapshot.py) with the [briefing filter](https://github.com/hpoenixf/fundlix/blob/29915cc8f1eb7ace73220554c7d67e54d50318fb/src/conversation/daily-official-candidates.mts). The existing [regression test](https://github.com/hpoenixf/fundlix/blob/29915cc8f1eb7ace73220554c7d67e54d50318fb/scripts/daily-official-fed-snapshot.test.py) checks whether duplicates take up slots. For this experiment I collected the feed after the cutoff and added enough later announcements to fill all 12 slots. I stopped at candidate selection. Other search paths in the briefing system could still recover the missing announcement.

Back to 7:59. When evaluating a research agent, I’d split “Why did it miss this story?” into two questions.

**Did the model see it? If it did, how did it decide what to keep?**

The second question is worth asking about the model’s research skills. This time, we could answer the first without asking the model at all. The announcement ranked 13th. The collector saw it and passed on only the first 12.

Further reading · [Scheduled research](./agent-autonomous-scheduled-research.md) · [A trustworthy evidence chain for financial agents](./financial-agent-trustworthy-evidence-chain.md) · [Explore and star the collection on GitHub](https://github.com/hpoenixf/eff-agent-article)

<script setup>
import BriefCutoffDemo from '../../.vitepress/theme/BriefCutoffDemo.vue'
</script>
