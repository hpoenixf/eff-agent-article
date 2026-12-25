---
title: "为什么 Agent 需要 Workspace？从一次性对话到长期研究（已合并）"
search: false
outline: false
---

<script setup>
import { onMounted } from 'vue'
import { withBase } from 'vitepress'
onMounted(() => {
  window.location.replace(withBase("/articles/open-etf-agent-research-project-workshop") + (window.location.hash || "#为什么-agent-需要-workspace-从一次性对话到长期研究"))
})
</script>

# 为什么 Agent 需要 Workspace？从一次性对话到长期研究（已合并）

本文已并入现行主文；旧书签仍可到达对应章节。禁用自动跳转时，也可从下面直接阅读。

[继续读主文](open-etf-agent-research-project-workshop.md)

<span id="为什么-agent-需要-workspace-从一次性对话到长期研究"></span>

[为什么 Agent 需要 Workspace？从一次性对话到长期研究](open-etf-agent-research-project-workshop.md#为什么-agent-需要-workspace-从一次性对话到长期研究)

<span id="一、为什么对话历史和-memory-还不够"></span>

[一、为什么对话历史和 Memory 还不够？](open-etf-agent-research-project-workshop.md#一、为什么对话历史和-memory-还不够)

<span id="二、workspace-应该成为独立-module-而不是第二个-agent"></span>

[二、Workspace 应该成为独立 Module，而不是第二个 Agent](open-etf-agent-research-project-workshop.md#二、workspace-应该成为独立-module-而不是第二个-agent)

<span id="三、跨-run-研究的关键-不能把-找到-当成-用过"></span>

[三、跨 Run 研究的关键：不能把“找到”当成“用过”](open-etf-agent-research-project-workshop.md#三、跨-run-研究的关键-不能把-找到-当成-用过)

<span id="一个具体例子"></span>

[一个具体例子](open-etf-agent-research-project-workshop.md#一个具体例子)

<span id="四、为什么-workspace-还要保存研究进展"></span>

[四、为什么 Workspace 还要保存研究进展？](open-etf-agent-research-project-workshop.md#四、为什么-workspace-还要保存研究进展)

<span id="五、长期存在的东西-更需要清楚的生命周期"></span>

[五、长期存在的东西，更需要清楚的生命周期](open-etf-agent-research-project-workshop.md#五、长期存在的东西-更需要清楚的生命周期)

<span id="目标修改不能改写正在执行的研究"></span>

[目标修改不能改写正在执行的研究](open-etf-agent-research-project-workshop.md#目标修改不能改写正在执行的研究)

<span id="归档不等于停止原有-run"></span>

[归档不等于停止原有 Run](open-etf-agent-research-project-workshop.md#归档不等于停止原有-run)

<span id="删除-workspace-不等于删除研究成果"></span>

[删除 Workspace 不等于删除研究成果](open-etf-agent-research-project-workshop.md#删除-workspace-不等于删除研究成果)

<span id="文件留存也遵守同样原则"></span>

[文件留存也遵守同样原则](open-etf-agent-research-project-workshop.md#文件留存也遵守同样原则)

<span id="六、这套设计实际上验证到了哪里"></span>

[六、这套设计实际上验证到了哪里？](open-etf-agent-research-project-workshop.md#六、这套设计实际上验证到了哪里)

<span id="七、什么时候值得引入-workspace"></span>

[七、什么时候值得引入 Workspace？](open-etf-agent-research-project-workshop.md#七、什么时候值得引入-workspace)

<span id="结语"></span>

[结语](open-etf-agent-research-project-workshop.md#结语)

[固定原始历史全文](https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/articles/agent-research-workspace-goal-continuity.md)
