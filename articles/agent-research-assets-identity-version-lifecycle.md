---
title: "一份研究报告，为什么需要先变成「资产」？"
description: "Fundlix 的公开研究资料模块：逻辑身份、解释版本、登记修订、冻结来源清单与历史报告；用两份合成费率表理解替换失败、竞争冲突、停用和恢复。"
readingBrief:
  takeaways:
    - "资料名、原始字节、提取解释、登记修订和任务所绑定的来源清单是不同事实。"
    - "新资料先完整导入，再竞争新修订；失败不会删掉仍可用的旧版本。"
    - "停用阻止新选择，不改写原任务冻结的依据；来源身份也不等于真实读取或金融判断。"
  appliesTo:
    - "项目内登记本地文本或 PDF，处理资料更新、并发提交和原报告回读。"
  notFor:
    - "任意文件永久收藏、多租户附件取得、自动 OCR 或对真实投资结论的保证。"
---

# 一份研究报告，为什么需要先变成「资产」？

> **Fundlix v2.2.2 公开模块 · Research Materials：** 资料登记按逻辑 ID、版本、内容及 manifest 约束；替换与停用不改写旧任务绑定，同一旧修订的竞争只能有一个胜者。[固定源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/research-project/materials.mts) · [对应测试](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/research-materials.test.mjs)。这里读的是已发布源码和原测试，不是新一轮模型实测或生产验收。

上星期，研究助手读了一张合成基金费率表，记录管理费为 0.30%。今天表格换成 0.25%。新的问题应使用哪个版本？旧报告是否还能解释上星期的结论？

需要先分清一件事：**更新资料是为下一次研究选择新依据，并不是回头改写昨天已经冻结的事实。** 下面用同一个合成例说明公开模块的边界。

## 一、文件、研究资产和证据，不是一回事

| 对象 | 解决的问题 | 仍不能说明 |
| --- | --- | --- |
| 原始字节 | 取得的文件内容是什么？ | 已读完全文 |
| contentKey | 该文件类型、原始内容及提取解释是否对应同一来源？ | 两份不同惯例的金融数字可以直接比较 |
| 资料 ID 和 version | 同一逻辑资料已经登记哪个版本？ | 用户已采用最新版本 |
| revision | 当前登记允许基于哪个先前状态变更？ | 一次旧操作可以覆盖新状态 |
| manifestSha256 | 本次任务明确冻结哪份来源清单？ | 这次模型确实读过清单中的每一页 |
| 原报告及证据 | 原任务留下了什么结果和实际来源？ | 旧判断在当前市场仍成立 |

资料名称不是身份的全部。相同字节在另一个文件名下可以幂等；一个 PDF 若提取解释不同，其来源解释不能仅凭原始文件哈希被混为一谈。资料登记属于具体项目，不意味着持有本地项目 ID 就取得任意用户资料权限。

~~~mermaid
flowchart LR
 A["本地文本或 PDF 原始字节"] --> B["来源与提取解释"]
 B --> C["逻辑资料 ID + version"]
 C --> D["固定 manifest"]
 D --> E["原任务定义"]
 E --> F["原报告与实际读取证据"]
 C --> G["新登记 revision"]
 G --> H["后续独立任务"]
~~~

## 二、为什么统一取得文件的入口，而不是给模型更多文件工具？

公开 Research Materials 聚焦已取得、经过项目导入路径校验的本地资料。由系统/用户建立待研究来源，再让模型使用受控的查找、读取和保存能力。模型不能靠自己写出一个文件路径，就扩大项目所允许访问的空间。

历史私有研究系统曾把业务 MCP 附件取得、DOCX/XLSX/HTML 提取和 Run 内临时证据统一接进 Host。那是不同版本的设计；不能把旧格式适配器、凭据下载或长期 Workspace 一概当成公开 Fundlix 已有。原[固定历史全文和图](https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/articles/agent-research-assets-identity-version-lifecycle.md)保留当时的来源取得和跨 Run 讨论。

## 三、版本切换：新文件解析失败，旧资料为什么不能丢？

危险的顺序是先删除 V1，再解析 V2。新文件损坏、取消或并发替换都会使用户丢失原来的依据。

现行公开材料模块先通过项目导入生成可用来源，在持有预期修订的前提下发布下一条登记状态。即使两个进程都读到了 revision 1，只有其中一份变更可以成为 revision 2；另一个应得到 `MATERIAL_CONFLICT`。原测试包含两个进程竞争、导入取消和空文件失败。相同的当前版本重试可以幂等；试图把已经替换的旧内容当成新版本静默回退则被拒绝。

~~~mermaid
flowchart TD
 A["V1 已提交 · revision 1"] --> B["完整导入候选 V2"]
 B --> C{"候选有效?"}
 C -- "否" --> D["保留 V1"]
 C -- "是" --> E{"预期修订仍为 1?"}
 E -- "否" --> F["返回冲突"]
 E -- "是" --> G["原子提交 revision 2 / V2"]
 G --> H["V1 仍可按原冻结依据解释"]
~~~

## 四、取得成功和“已经读遍全文”之间，还隔着覆盖范围

有原文、已提取、实际读回与金融结论是不同证据。公开测试验证 PDF 某个提取快照中包含三页和原文摘要身份；这不是声称已经执行任意扫描页 OCR，也不是模型看过整个 PDF。

如果模型这次只读到了第八页，可以解释第八页返回的条款，却不能说未读页面没有其他限制。保存固定 manifest 是确定资料版本的前提，真正对某项费率作判断还需要阅读位置、时点、单位和对应来源。

## 五、第一种 Workspace：单次 Run 的证据工作区

旧私有体系曾用 Evidence Workspace 表示单次任务的受控证据视图。在公开项目合同里，更直接的事实是：原任务定义冻结选择好的 `sourceManifestSha256`。后续替换不会改写这项绑定。

[当前正式测试](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/research-materials.test.mjs)明确覆盖：先冻结历史 manifest，再替换、停用，甚至移去资料登记目录；原任务仍能通过固定项目来源快照完成脚本化报告，报告来源仍是那个旧文档。它不证明当前生产文件永久保存，也不代表历史报告中的引用可通行于所有其他任务。

## 六、第二种 Workspace：跨 Run 的长期研究空间

公开 Project 能组织任务；新任务可按当前有效来源选择不同 manifest。旧私有 Research Workspace 的目标版本、跨 Run Progress Checkpoint 和临时 MCP 文件复用规则，不自动成为公开系统的承诺。

停用一份资料是明确的操作：当前登记列表不再包含它，连新发起的旧版本 `select` 也会得到 `MATERIAL_REMOVED`。在停用之前已经接纳的任务仍拥有原冻结来源。两者并不矛盾：停止未来选择，不篡改原来已经建立的研究记录；权限撤销、实际文件留存与删除仍有各自的合同。

## 七、为什么这仍不能直接决定投资结论？

同一份合成费率表 0.30% 与 0.25% 可以证明资料内容变化。却未必能证明现实产品确实改价、两项费率采用同一计算口径，或者应该购买。资料模块解决的是引用对象；PDF 读取、检索、计算、时点和研究结论各自需要证据。

## 八、现行实现与下一步

正式版材料路径的容量是 64 个资料 ID、每项 32 个版本、256 个登记代际，单条状态 512 KiB；达上限时拒绝，不偷偷删除旧来源。丢失快照不能自动变空库；显式恢复只采用能够校验的既有提交字节。测试还覆盖实际进程在封存链接后被终止、读取遇到合法并发提交时返回冲突，以及非本模块拥有的链接不被接受。

要复现可先读[CLI 固定测试](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/research-materials-cli.test.mjs)和[交错与中止固定测试](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/research-materials-interleaving.test.mjs)。下节的费率例子来自早期可复现的公开练习，仍保留其当时命令与原始证据；我们不拿历史的模型分数冒充现版本通过率。

<span id="资料更新以后-让-agent-用新版继续研究-旧报告还能查证"></span>
<span id="一、先把资料和研究任务分开"></span>
<span id="二、给上周的任务选定第一版"></span>
<span id="三、更新资料-再交一份新任务"></span>
<span id="四、别只看「最新版」-回查两次任务"></span>
<span id="在工作台里-把选定资料与开始研究分开"></span>
<span id="带走一个习惯-更新不等于改写"></span>

## 零模型选版练习：从 0.30% 到 0.25% 仍能核对历史

用两份完全合成的同名费率表，第一版写 0.30%，第二版写 0.25%。将第一份登记为 `fee-sheet`，明确选 version 1 得到 manifest M1 并提交 Run `fee-last-week`；替换时携带预期修订 1，选择 version 2 得到 M2 并提交 Run `fee-this-week`。两次 Run 的 `sourceManifestSha256` 应分别等于 M1 和 M2，且 M1≠M2。两个提交处于 `ready`、模型与工具用量均为零，这只证明任务绑定，不等于已经生成报告。再次使用过期修订 1 停用必须得到 `MATERIAL_CONFLICT`，不能破坏当前修订 2。

完整终端命令、合成费率表和固定 v0.33 离线练习保留在[已合并的历史全文](https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/articles/open-etf-agent-material-version-workshop.md)；现行公开测试定位为 [material CLI](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/research-materials-cli.test.mjs) 与 [交错与中止](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/research-materials-interleaving.test.mjs)。任务冻结、确认与执行三件事分别判断。历史 v1.3.4 工作台材料预检是另一固定版本的受限路径；不把冻结视为调用授权。

## 结语

一份资料要在不同研究任务中可靠地使用，先要有可核对的来源、版本、修订和冻结身份。**先定义哪份资料有效，再决定本次研究用什么；旧报告的身份不会因为今天更新而消失。**

接下来可读[从第一次提问到重新打开：用 Fundlix 做一次可回看的研究](open-etf-agent-verify-and-reopen-research.md)，把来源选择与实际答案、历史回读及交付连起来。

<LearningPathNav />

延伸阅读：[PDF 从文本到证据](024-agent-pdf-from-text-to-evidence.md) · [把自己的资料交给 Agent](open-etf-agent-research-project-workshop.md) · [研究结果如何按需进入模型上下文](tool-results-outside-model-context.md)。
