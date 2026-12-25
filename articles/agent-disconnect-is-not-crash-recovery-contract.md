---
title: "断线不是崩溃：为什么 Agent 不必恢复原来的执行图？（已合并）"
search: false
outline: false
---

<script setup>
import { onMounted } from 'vue'
import { withBase } from 'vitepress'
onMounted(() => {
  window.location.replace(withBase("/articles/agent-checkpoint-ownership-and-recovery") + (window.location.hash || "#断线不是崩溃-为什么-agent-不必恢复原来的执行图"))
})
</script>

# 断线不是崩溃：为什么 Agent 不必恢复原来的执行图？（已合并）

本文已并入现行主文；旧书签仍可到达对应章节。禁用自动跳转时，也可从下面直接阅读。

[继续读主文](agent-checkpoint-ownership-and-recovery.md)

<span id="断线不是崩溃-为什么-agent-不必恢复原来的执行图"></span>

[断线不是崩溃：为什么 Agent 不必恢复原来的执行图？](agent-checkpoint-ownership-and-recovery.md#断线不是崩溃-为什么-agent-不必恢复原来的执行图)

<span id="一、先问清哪一种连接断了"></span>

[一、先问清哪一种连接断了](agent-checkpoint-ownership-and-recovery.md#一、先问清哪一种连接断了)

<span id="二、旧方案当时为什么合理-现在为何愿意后退"></span>

[二、旧方案当时为什么合理，现在为何愿意后退？](agent-checkpoint-ownership-and-recovery.md#二、旧方案当时为什么合理-现在为何愿意后退)

<span id="三、取消旧图重建-不能取消原效果"></span>

[三、取消旧图重建，不能取消原效果](agent-checkpoint-ownership-and-recovery.md#三、取消旧图重建-不能取消原效果)

<span id="四、短期继续研究-继承材料-不继承执行权"></span>

[四、短期继续研究：继承材料，不继承执行权](agent-checkpoint-ownership-and-recovery.md#四、短期继续研究-继承材料-不继承执行权)

<span id="五、保留受限唤醒-不要一刀切关掉恢复"></span>

[五、保留受限唤醒，不要一刀切关掉恢复](agent-checkpoint-ownership-and-recovery.md#五、保留受限唤醒-不要一刀切关掉恢复)

<span id="六、把验收从-能重建图-改为-没有丢失该保留的事实"></span>

[六、把验收从“能重建图”改为“没有丢失该保留的事实”](agent-checkpoint-ownership-and-recovery.md#六、把验收从-能重建图-改为-没有丢失该保留的事实)

<span id="结语-恢复最重要的是保持事实-不是维持幻觉"></span>

[结语：恢复最重要的是保持事实，不是维持幻觉](agent-checkpoint-ownership-and-recovery.md#结语-恢复最重要的是保持事实-不是维持幻觉)

<span id="延伸阅读"></span>

[延伸阅读](agent-checkpoint-ownership-and-recovery.md#延伸阅读)

[固定原始历史全文](https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/articles/agent-disconnect-is-not-crash-recovery-contract.md)
