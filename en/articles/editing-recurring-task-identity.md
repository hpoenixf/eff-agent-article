---
title: "BABA and 09988 Are Both Alibaba. Why Recreate the Task?"
description: "A watch switched from Hong Kong to US-listed Alibaba illustrates entity identity, mutable configuration and derived fields—and why replacing a task can be simpler than changing its identity."
readingBrief:
  takeaways:
    - "One company can have different traded instruments; a securities watch cannot identify its target by company name alone."
    - "Define the entity first, then distinguish immutable identity, mutable configuration and derived fields."
    - "The domain defines shared identity constraints; a subsystem can add its own constraints, not weaken the shared ones."
    - "Update settings when identity is unchanged; replace the task with a new ID when identity changes, keeping old history under the original task."
  appliesTo:
    - "Developers designing watches, recurring research, or other editable business entities."
  notFor:
    - "Readers seeking investment advice or a complete implementation of asynchronous message delivery."
---

<script setup>
import { withBase } from 'vitepress'
</script>

<span id="after-a-watch-changes-what-happens-to-yesterday-s-report-and-the-queued-alert"></span>

# BABA and 09988 Are Both Alibaba. Why Recreate the Task?

**BABA and 09988 are both tickers for Alibaba. Are they the same thing?**

If we are studying Alibaba as a company, they point to the same issuer. For a market watch, however, they are different instruments.

09988 is the HKD counter for ordinary shares traded in Hong Kong. BABA is an American depositary share (ADS) traded on the New York Stock Exchange; each ADS represents eight ordinary shares. Their quote currencies, price units and market sessions differ. Alibaba distinguishes the two in its [fiscal 2026 Form 20-F](https://www.sec.gov/Archives/edgar/data/1577552/000119312526231755/baba-20260331.htm) and [investor information](https://www.alibabagroup.com/en-US/faqs-investor-information).

Once I wanted to switch a watch for Hong Kong-listed Alibaba to US-listed Alibaba.

Initially it seemed like an ordinary edit. Both are Alibaba, so surely changing the ticker and time zone would do. But after editing, some text referred to US-listed Alibaba and other text still referred to the Hong Kong instrument. A field had been missed.

We could keep fixing the edit: update the missing copy, add another synchronization rule, and inspect other related fields, such as trading hours, currency and data sources. Each new field would create another opportunity to forget a dependency in that edit path.

Eventually I asked: **If the security being watched has changed, why insist on retaining the old watch task?**

<span id="what-can-change-within-one-subscription"></span>

## First ask what the entity actually is

What is a watch task, really?

It is not a database row. It is an ongoing agreement to observe a particular security in a particular market, for a chosen metric, and notify the user when a condition is met.

If I raise an alert threshold from 3% to 5%, the security and purpose remain the same. The agreement still holds; I just want fewer notifications. That is the same task.

If I switch from Hong Kong-listed Alibaba to US-listed Alibaba, the observed instrument changes. The database ID could remain untouched, yet it would no longer represent the original agreement.

<figure class="recurring-task-figure">
<picture><source media="(max-width: 700px)" :srcset="withBase('/diagrams/recurring-task-identity/identity-en-mobile.svg')" /><img :src="withBase('/diagrams/recurring-task-identity/identity-en.svg')" alt="Alibaba has two distinct traded instruments: Hong Kong ordinary shares 09988 and US ADSs BABA. Changing a threshold from 3% to 5% keeps watch A; replacing the security stops A, retains its history and creates B." loading="lazy" /></picture>
<figcaption><strong>Figure 1 · Changing a setting and changing the subject are different operations.</strong> <a class="diagram-original" :href="withBase('/diagrams/recurring-task-identity/identity-en.svg')">Open full diagram</a></figcaption>
</figure>

An ID is a reference, not the definition of what the entity is. The more important question is which conditions make us regard it as the same business object.

One useful test is: **If a field changes, can yesterday's record still correctly belong to today's entity?**

Yesterday's move in Hong Kong-listed Alibaba and today's move in US-listed Alibaba do not become a continuous watch history just because the task ID stayed the same. On the other hand, after a threshold change, yesterday's alert still belongs to the original security; it just needs to retain the threshold that applied at the time.

This is also why we should not make every field immutable. Recreating the task for every threshold adjustment would needlessly split a valid history.

## Separate identity from configuration

Start with three categories of task fields:

| Category | Watch-task examples | What happens on change |
| --- | --- | --- |
| Identity | Market, canonical security identifier; the metric that defines a particular task | Replace the task when its identity changes |
| Mutable configuration | Alert threshold, check frequency, display name | Update the existing task |
| Derived information | Trading time zone, quote currency, security-specific text | Derive again from the new task's identity |

Completed execution records are a separate category. Yesterday's observation, triggering conditions, report and statistics are facts about past work, not fields to update with today's settings.

The classification is domain-dependent. Replacing an alias with the canonical code for the same traded instrument does not change its identity. Switching between providers that produce genuinely comparable observations need not require a new task either. Conversely, changing the metric to a non-comparable kind of observation may change the purpose even if the security stays the same.

<span id="two-questions-to-answer-on-save"></span>

## Define immutability at two levels

Leaving each form to decide which fields can change invites inconsistent rules. A watch implementation and a recurring research implementation might reach different conclusions about the same security.

I prefer two levels of invariants.

**The first level is the shared system or domain constraint.** For securities tasks, the market and canonical security identification together determine the traded instrument. The rightful domain owner should define this consistently across watches and research. A non-securities task has its own domain identity; do not invent irrelevant market fields for it.

**The second level is additional subsystem constraints.** A watch can also identify its observation metric. Recurring research can identify its topic, purpose or measurement basis. A subsystem can add invariants, but it must not weaken the shared domain constraints.

<figure class="recurring-task-figure">
<picture><source media="(max-width: 700px)" :srcset="withBase('/diagrams/recurring-task-identity/delivery-en-mobile.svg')" /><img :src="withBase('/diagrams/recurring-task-identity/delivery-en.svg')" alt="Shared securities identity plus subsystem-specific identity fields determines if the task remains the same entity. Mutable settings include threshold, time and display name. Same identity updates in place; changed identity stops the old task and creates a new one." loading="lazy" /></picture>
<figcaption><strong>Figure 2 · Domain and subsystem define identity; the editor follows one rule.</strong> <a class="diagram-original" :href="withBase('/diagrams/recurring-task-identity/delivery-en.svg')">Open full diagram</a></figcaption>
</figure>

When the system receives an edit request, it can apply a common decision: update permitted configuration if identity is unchanged; enter the replacement flow if it changes. A model should not guess that two similar strings refer to the same instrument, and every form should not need its own synchronization logic. Clarify ambiguous targets with the user first.

<span id="by-the-time-the-worker-picks-up-the-email-a-is-back"></span>

## Why replacing the task is simpler

Back to Alibaba. Once the user confirms the replacement, stop task A, which watches Hong Kong-listed Alibaba, and create task B for US-listed Alibaba.

B receives a new ID. The new identity determines derived information, data scope and applicable permissions; it begins with its own baseline. If previously chosen settings such as threshold and frequency still apply, explicitly use them as configuration for the new task, rather than blindly carrying over A's history, baseline, authority and execution state.

The user does not need to delete a task on one page and create it on another. The interface can offer one “change security” action, with the service stopping and creating in one transaction. If creation fails, the original task remains active; retrying the same request should not create two tasks.

Historical attribution becomes straightforward. A's reports remain under A. If the user later changes back to Hong Kong-listed Alibaba, create task C rather than reviving A. History can still be queried by security, but the execution state of A, B and C remains separate.

<span id="enforce-cancellation-where-the-side-effect-happens"></span>

A completed report belongs to the old task. Recheck eligibility before handing an obsolete pending alert to an email provider. A request already handed off or whose outcome is unknown cannot be guaranteed recalled or blindly resent simply because the task was replaced. We do not need a task-generation scheme just to retain one ID across three naturally distinct lifetimes.

<span id="following-one-record-through-fundlix"></span>

## Turn the idea into a design habit

The next time you design an editable business entity, ask four questions before defining its interface:

1. What is this entity? Which object, purpose or measurement basis does it represent?
2. Which fields define identity, and which only describe how it works?
3. Which constraints belong to the shared domain, and which should the subsystem add?
4. If identity changes, would stopping the old entity and creating a new one be simpler than maintaining more interdependent state under the original ID?

This applies beyond securities watches, including website monitoring and scheduled research. It does not require every business object to be immutable; it protects the meaning of the entity and facts that have already occurred.

Fundlix tracks this design principle in its public issues: [entity identity and configuration boundaries #1005](https://github.com/hpoenixf/fundlix/issues/1005), [editing watches #996](https://github.com/hpoenixf/fundlix/issues/996) and [pending alerts for old tasks #995](https://github.com/hpoenixf/fundlix/issues/995). These are open design and verification tasks, not evidence that this replacement design is already deployed.

This is a concrete application of the [smallest sufficient mechanism](/en/principles#principle-6) and of [differentiated interface stability](/en/principles#method-7).

**Define what an entity is before deciding which fields can be changed.** Sometimes creating a new entity is not a blunt workaround; it is the most faithful and simplest design.

<style scoped>
.recurring-task-figure { margin: 26px 0; }
.recurring-task-figure picture, .recurring-task-figure img { display: block; width: 100%; height: auto; }
.recurring-task-figure figcaption { margin-top: 12px; font-size: 14px; line-height: 1.7; }
</style>
