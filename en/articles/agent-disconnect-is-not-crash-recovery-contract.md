---
title: "A Disconnected Browser Is Not a Crashed Agent: Why Recovery Need Not Rebuild the Execution Graph (consolidated)"
search: false
outline: false
---

<script setup>
import { onMounted } from 'vue'
import { withBase } from 'vitepress'
onMounted(() => {
  window.location.replace(withBase("/en/articles/agent-checkpoint-ownership-and-recovery") + (window.location.hash || "#a-disconnected-browser-is-not-a-crashed-agent-why-recovery-need-not-rebuild-the-execution-graph"))
})
</script>

# A Disconnected Browser Is Not a Crashed Agent: Why Recovery Need Not Rebuild the Execution Graph (consolidated)

This article was consolidated into one current primary reading. Old bookmarks open the matching section; if automatic forwarding is disabled, use the links below.

[Read the receiving article](agent-checkpoint-ownership-and-recovery.md)

<span id="a-disconnected-browser-is-not-a-crashed-agent-why-recovery-need-not-rebuild-the-execution-graph"></span>

[A Disconnected Browser Is Not a Crashed Agent: Why Recovery Need Not Rebuild the Execution Graph](agent-checkpoint-ownership-and-recovery.md#a-disconnected-browser-is-not-a-crashed-agent-why-recovery-need-not-rebuild-the-execution-graph)

<span id="_1-which-connection-actually-disconnected"></span>

[1. Which Connection Actually Disconnected?](agent-checkpoint-ownership-and-recovery.md#_1-which-connection-actually-disconnected)

<span id="_2-why-the-older-recovery-design-was-reasonable—and-why-we-reduced-the-promise"></span>

[2. Why the Older Recovery Design Was Reasonable—and Why We Reduced the Promise](agent-checkpoint-ownership-and-recovery.md#_2-why-the-older-recovery-design-was-reasonable—and-why-we-reduced-the-promise)

<span id="_3-stop-rebuilding-the-graph-not-preserving-its-effects"></span>

[3. Stop Rebuilding the Graph, Not Preserving Its Effects](agent-checkpoint-ownership-and-recovery.md#_3-stop-rebuilding-the-graph-not-preserving-its-effects)

<span id="_4-continue-the-research-by-reusing-evidence-not-execution-authority"></span>

[4. Continue the Research by Reusing Evidence, Not Execution Authority](agent-checkpoint-ownership-and-recovery.md#_4-continue-the-research-by-reusing-evidence-not-execution-authority)

<span id="_5-keep-legitimate-wakes-instead-of-deleting-every-checkpoint"></span>

[5. Keep Legitimate Wakes Instead of Deleting Every Checkpoint](agent-checkpoint-ownership-and-recovery.md#_5-keep-legitimate-wakes-instead-of-deleting-every-checkpoint)

<span id="_6-verify-preserved-facts-not-the-appearance-of-a-reconstructed-graph"></span>

[6. Verify Preserved Facts, Not the Appearance of a Reconstructed Graph](agent-checkpoint-ownership-and-recovery.md#_6-verify-preserved-facts-not-the-appearance-of-a-reconstructed-graph)

<span id="conclusion-preserve-truth-not-the-illusion-of-continuous-execution"></span>

[Conclusion: Preserve Truth, Not the Illusion of Continuous Execution](agent-checkpoint-ownership-and-recovery.md#conclusion-preserve-truth-not-the-illusion-of-continuous-execution)

<span id="further-reading"></span>

[Further Reading](agent-checkpoint-ownership-and-recovery.md#further-reading)

[Fixed historical full text](https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/en/articles/agent-disconnect-is-not-crash-recovery-contract.md)
