---
title: "做了一整晚，周报还停在外围：我们为什么把一个大 Spec 拆成三期？（已合并）"
search: false
outline: false
---

<script setup>
import { onMounted } from 'vue'
import { withBase } from 'vitepress'
onMounted(() => {
  window.location.replace(withBase("/articles/032-ai-development-from-bug-loop-to-task-convergence") + (window.location.hash || "#做了一整晚-周报还停在外围-我们为什么把一个大-spec-拆成三期"))
})
</script>

# 做了一整晚，周报还停在外围：我们为什么把一个大 Spec 拆成三期？（已合并）

本文已并入现行主文；旧书签仍可到达对应章节。禁用自动跳转时，也可从下面直接阅读。

[继续读主文](032-ai-development-from-bug-loop-to-task-convergence.md)

<span id="做了一整晚-周报还停在外围-我们为什么把一个大-spec-拆成三期"></span>

[做了一整晚，周报还停在外围：我们为什么把一个大 Spec 拆成三期？](032-ai-development-from-bug-loop-to-task-convergence.md#做了一整晚-周报还停在外围-我们为什么把一个大-spec-拆成三期)

<span id="一、我们原本只是想让-agent-写一份周报"></span>

[一、我们原本只是想让 Agent 写一份周报](032-ai-development-from-bug-loop-to-task-convergence.md#一、我们原本只是想让-agent-写一份周报)

<span id="二、一个晚上过去了-我们还在完善外围能力"></span>

[二、一个晚上过去了，我们还在完善外围能力](032-ai-development-from-bug-loop-to-task-convergence.md#二、一个晚上过去了-我们还在完善外围能力)

<span id="三、真正改变方向的-是重新定义第一份结果"></span>

[三、真正改变方向的，是重新定义第一份结果](032-ai-development-from-bug-loop-to-task-convergence.md#三、真正改变方向的-是重新定义第一份结果)

<span id="四、html-又让我们发现-有些能力根本不该属于周报"></span>

[四、HTML 又让我们发现：有些能力根本不该属于周报](032-ai-development-from-bug-loop-to-task-convergence.md#四、html-又让我们发现-有些能力根本不该属于周报)

<span id="五、一期、二期、三期-最后到底怎样划分"></span>

[五、一期、二期、三期，最后到底怎样划分？](032-ai-development-from-bug-loop-to-task-convergence.md#五、一期、二期、三期-最后到底怎样划分)

<span id="六、拆分之后-交付终于有了可证明的结果"></span>

[六、拆分之后，交付终于有了可证明的结果](032-ai-development-from-bug-loop-to-task-convergence.md#六、拆分之后-交付终于有了可证明的结果)

<span id="七、怎样防止下一个大-spec-再次陷入这种困境"></span>

[七、怎样防止下一个大 Spec 再次陷入这种困境？](032-ai-development-from-bug-loop-to-task-convergence.md#七、怎样防止下一个大-spec-再次陷入这种困境)

<span id="第一-设计阶段必须先说清第一份交付物"></span>

[第一，设计阶段必须先说清第一份交付物](032-ai-development-from-bug-loop-to-task-convergence.md#第一-设计阶段必须先说清第一份交付物)

<span id="第二-允许完整设计-但不允许提前实施所有阶段"></span>

[第二，允许完整设计，但不允许提前实施所有阶段](032-ai-development-from-bug-loop-to-task-convergence.md#第二-允许完整设计-但不允许提前实施所有阶段)

<span id="第三-真正按阶段维护任务和验收-不只是给清单加标签"></span>

[第三，真正按阶段维护任务和验收，不只是给清单加标签](032-ai-development-from-bug-loop-to-task-convergence.md#第三-真正按阶段维护任务和验收-不只是给清单加标签)

<span id="第四-把-是否值得新增机制-放回原有设计评审"></span>

[第四，把“是否值得新增机制”放回原有设计评审](032-ai-development-from-bug-loop-to-task-convergence.md#第四-把-是否值得新增机制-放回原有设计评审)

<span id="第五-验收沿真实交付路径-证据足够就停止扩大范围"></span>

[第五，验收沿真实交付路径，证据足够就停止扩大范围](032-ai-development-from-bug-loop-to-task-convergence.md#第五-验收沿真实交付路径-证据足够就停止扩大范围)

<span id="这一套方法什么时候启动"></span>

[这一套方法什么时候启动？](032-ai-development-from-bug-loop-to-task-convergence.md#这一套方法什么时候启动)

<span id="八、最后-我们改变了对完整设计的理解"></span>

[八、最后，我们改变了对完整设计的理解](032-ai-development-from-bug-loop-to-task-convergence.md#八、最后-我们改变了对完整设计的理解)

<span id="延伸阅读与交流"></span>

[延伸阅读与交流](032-ai-development-from-bug-loop-to-task-convergence.md#延伸阅读与交流)

[固定原始历史全文](https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/articles/agent-weekly-review-staged-delivery.md)
