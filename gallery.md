---
layout: page
sidebar: false
title: 架构图册
description: 从最小循环到完整系统，沿阅读路线看架构。
---

<div class="vp-doc owner-gallery">

# 架构图册

从最小循环到完整系统，沿阅读路线看架构。

**现行公开模块：** [Fundlix 六层模块地图](/open-etf-agent#module-map)，以固定正式版本的公开源码、模块清单和验证边界为准。下方 47 个 Owner 是历史架构设计视角，不是当前公开模块数量，也不代表生产能力已验收；保留供理解旧设计与阅读旧文。

<ArchitectureGallery>

| 阅读分组 | Owner（点击定位详情） |
| --- | --- |
| 交互与 Run 准入 | [A25 客户端交互与阅读](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A25)；[A01 账户身份](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A01)；[A02 对话接纳与任务接续](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A02)；[A04 Run 授权与能力准入](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A04) |
| 方法、插件与受控执行 | [A12 Skill 方法与资源](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A12)；[A13 插件准入与生命周期](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A13)；[A29 生命周期事件与 Hook 执行](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A29)；[A31 MCP 服务接入](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A31)；[A11 受控工具调用](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A11)；[A21 隔离分析](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A21)；[A33 精确数值运算](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A33)；[A34 模型能力呈现与工具表面](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A34) |
| 研究决策与运行控制 | [A03 研究决策与综合](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A03)；[A05 Run 资源管理（含 Deep）](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A05)；[A06 Run 继续与终结（含收尾协调）](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A06)；[A07 Child 执行生命周期](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A07)；[A37 持久人机交互 HIO](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A37)；[A08 持久控制事件](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A08)；[A09 定时任务](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A09)；[A15 行动提醒协调](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A15)；[A38 个人 Credits 账户与用量归属](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A38) |
| 正文、文件与交付 | [A23 正文发布与内容准备](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A23)；[A22 私有产物保存、访问与分享](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A22)；[A24 会话事件与历史交付](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A24)；[E04 研究调用证据留存与回读](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=E04)；[A40 用户回答反馈事实](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A40) |
| 研究材料、时间与结果 | [A17 研究资料资产](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A17)；[A18 Web 研究读取](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A18)；[A36 时间语义与市场 Session](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A36)；[A19 PDF 文档读取](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A19)；[A20 知识检索](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A20)；[A16 研究结果与引用管理](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A16) |
| 独立投资权威 · Agent 只读 | [B01 市场证据采集](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=B01)；[B02 投资事实读取](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=B02)；[B03 确定性投资计算](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=B03)；[B04 投资账本与确认](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=B04)；[B05 原子报告生产](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=B05) |
| 模型配置与调用 | [A32 模型目录与路由配置](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A32)；[A10 模型调用与请求配置](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A10)；[A30 Provider 容量准入](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A30)；[A35 内容安全与信任](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A35) |
| 上下文装配 | [A14 上下文投影与拟合](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A14)；[A28 Main 上下文压缩](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A28)；[A41 跨 Run 会话历史压缩](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A41) |
| 个性化能力 | [A26 长期记忆](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A26)；[A27 每日个性研究](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A27)；[A39 用户专家配置与组合](https://hpoenixf.com/fundlix-article/visuals/owner-architecture/index.html#owner=A39) |

</ArchitectureGallery>

[架构原则](/principles) · [图册资源](https://github.com/hpoenixf/fundlix-article/tree/main/visuals)

</div>
