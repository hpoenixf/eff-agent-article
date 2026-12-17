---
title: "Switching AI assistants? You shouldn't have to introduce yourself all over again"
description: "Carry over lasting preferences in a one-page handoff, keep each preference in scope, and check in a fresh chat that your new assistant uses it correctly."
tags:
  - Agent Memory
  - Product design
readingBrief:
  takeaways:
    - "Use a short handoff to avoid repeating preferences; retrieve the original if you need to keep working on an old report."
    - "Preserve the purpose and time frame of each statement, and don't treat an assistant's inference as a fact you confirmed."
    - "After importing, test in a fresh chat whether the new assistant applies a preference correctly instead of merely repeating it."
  appliesTo:
    - "Readers moving selected preferences between assistants without uploading their entire chat history."
  notFor:
    - "Readers restoring a full chat archive or looking to use Fundlix's memory import before it launches."
---

# Switching AI assistants? You shouldn't have to introduce yourself all over again

When I get a new phone, I transfer my contacts. I don’t go out of my way to bring back the delivery notifications from two years ago. Switching AI assistants feels much the same. You’ve had plenty of conversations, but there are usually only a few things you don’t want to explain again.

I like to hear the conclusion first, for instance. If we’re comparing options, show me the evidence. If we’re discussing money I might need next year, ask when I need it before talking about returns. That takes a few lines to write down and can spare you several rounds of questions.

**Bring the few things that will still change an answer.**

## You said it, but not about everything

Here’s a fictional example. You tell your old assistant, “I need the money I set aside for studying abroad next year. I don’t want that money subject to big swings.” Later, when asked to summarize what it knows about you, it writes, “The user is a conservative investor.”

The two statements can sound close enough. The difference becomes clear when you ask your new assistant about money you don’t plan to touch for ten years. You were talking about one pool of money and when you’ll need it. The assistant may take it as a constraint on your entire portfolio.

Bring the original statement. If you never told the old assistant how much volatility you’re comfortable with more generally, let the new one ask. **Sometimes what gets lost in a move is just a few words: “this money” and “next year.”**

## Make a one-page handoff first

There are already ways to do this: [Claude can import and export memory](https://support.claude.com/en/articles/12123587-import-and-export-your-memory-from-claude), and [Gemini treats importing memory and importing chat history as separate choices](https://support.google.com/gemini/answer/16868299). If all you want is to stop explaining the same things, I’d start with a short handoff instead of uploading an entire chat archive. If you need to revise an old report, find the original report; a profile isn’t a replacement for it.

Try giving your current assistant this prompt:

> Based only on information you can actually access, list up to ten lasting preferences, goals, or constraints worth bringing to another assistant. Mark each as something I explicitly said or something you inferred. If it applies only to a project, a pool of money, or a period of time, keep that scope. If older and newer statements conflict, show the difference and don’t decide for me. Leave out contact details, account numbers, balances, transaction records, and credentials. Finish with a short list of things the new assistant should ask me again.

The result is a draft, not a complete record. [ChatGPT’s memory documentation](https://help.openai.com/en/articles/8590148-memory-in-chatgpt) notes that its memory summary does not necessarily cover everything it can reference. I’d remove anything I don’t want to give another service, turn unconfirmed inferences into questions, and save the rest as editable text. If the new assistant has no import feature, paste just the relevant lines into the current conversation. It doesn’t need the whole page.

## See what it does next time

If the new assistant supports memory across conversations, open a fresh chat after importing. Don’t paste the handoff again. Ask: “I have two pools of money. One is for tuition next year, and I won’t need the other for ten years. What would you check before discussing them?”

I’m not looking for it to recite “studying abroad.” I want it to treat the two pools separately and ask if it doesn’t know my long-term risk preference. If it still calls me “a conservative investor,” I’d fix that line in the handoff. There’s no need to move everything again.

**Fundlix is designing a way to make that correction easier.** The proposed [memory import flow](https://github.com/hpoenixf/fundlix/issues/305) starts in the memory-management page: a button fills in an editable request; sending it generates a prompt you can copy. Paste the other assistant’s reply back into the same page to see cards for possible additions, updates, conflicts, and skips. A card shows that an item was saved only after a successful write. Conflicting risk preferences should prompt a question, inferred preferences shouldn’t be saved by default, and you should be able to undo a bad import. This feature isn’t live yet. When it is, we’ll revisit the same example: what did you have to explain before, what did the assistant carry forward, and what should it still ask?
