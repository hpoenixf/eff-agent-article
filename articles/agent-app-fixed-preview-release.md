---
title: "固定预发与正式发版：怎样证明正在运行的是刚刚验证过的版本"
description: "从 Vercel 固定环境与 Linux 制品提升两个场景，拆分 Git 提交、部署身份、环境绑定、回退及真实业务验收。"
readingBrief:
  takeaways:
    - "固定域名是入口，不是某次提交的证据。"
    - "Preview 提升与已构建 Production 制品提升可能是不同流程。"
    - "回退应用代码不等于回退数据库或外部效果。"
  appliesTo:
    - "同时维护个人 AI 应用预发和正式环境的开发者。"
  notFor:
    - "已执行的 Vercel 配置变更或未经验证的零停机承诺。"
---

# 固定预发与正式发版：怎样证明正在运行的是刚刚验证过的版本

假设我的研究站有一个固定的预发地址。今天连续提交两次改动，我打开预发页面能正常登录，却不知道看到的是第一次成功构建、第二次候选，还是仍在使用旧域名绑定的部署。页面能打开不是验收结论。

## 分开三个身份

| 身份 | 可核对对象 |
| --- | --- |
| 源码 | 完整 Git SHA 与构建输入 |
| 制品或部署 | 不可变归档摘要、镜像 digest 或平台 deployment ID |
| 运行环境 | 实际数据库、认证域、任务开关、域名绑定 |

在 Linux 单机上，可以让预发和正式使用同一不可变制品，分别加载独立环境绑定。构建产物保存于新目录；不直接覆盖正在运行的路径。制品摘要来自受控 CI，不仅是与压缩包一起下载的一份文本。

## Vercel 的稳定入口不是固定提交

[Vercel Environments](https://vercel.com/docs/deployments/environments)说明 Preview、Production 及支持套餐的 Custom Environments 有独立环境配置。可以选择固定预发分支或在支持的套餐配置 staging 环境与域名，同时隔离数据库、身份和通知目标。

在已链接且授权的测试项目中，可先使用只读命令：

```sh
vercel list --status READY
# Replace with the actual authorized candidate deployment URL:
vercel inspect <deployment-url>
```

实际执行时把占位 URL 替换为真实候选。通过部署元数据确认目标环境、源码、deployment ID；固定域名再回读绑定。对于手动构建，保存唯一发布标识，从对应部署记录取得候选，而非根据列表最近时间猜测。Git 仓库的写权限和 Vercel Git 集成的仓库访问权也独立核对。

不要把 Preview 测试直接写成「同一制品提升正式」。[Vercel 提升部署文档](https://vercel.com/docs/deployments/promoting-a-deployment)区分 Preview 提升（可重新构建并采用生产配置）、已暂存的 Production 构建提升（可不重建）以及现有 Production 回退。根据当前平台支持选择，分别记录实际制品与目标环境。不要在测试时让真实客户或私人数据进入候选。

## 验收记录要能定位实际部署

| 检查项 | 需要保留的证据 |
| --- | --- |
| 构建 | 完整 SHA、制品摘要或部署 ID |
| 环境 | 数据库身份、必需迁移、受控配置标识 |
| Web | 真实域名、认证与报告读回 |
| Worker | 同环境的任务领取、结果保存、调度状态 |
| 外部消息 | 受控测试目标与渠道回执 |

回退前保存上一健康部署的兼容条件。应用回退不撤销已执行数据库迁移、外部发送或模型调用；不兼容 schema 要先制定兼容迁移、前滚或单独数据恢复方案。

本文是发布流程设计，未更改真实 Vercel 项目或云主机。相关实践见[低成本部署与恢复](/articles/agent-app-deployment-recovery)、[数据库就绪](/articles/agent-app-database-readiness)和 [Open ETF Agent 应用路线图](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.zh-CN.md)。
