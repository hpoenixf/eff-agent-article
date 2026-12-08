---
title: 部署运维
description: 个人 Agent 应用的部署、后端、数据库、异步任务、外部服务及多模态交付工程实践与设计。
---

# 部署运维

如果你要从零部署一个能长期运行的个人 Agent，先走下方的实战路线。数据库选型、后台执行、发版和恢复都围绕同一份合成研究报告：第一次写进去，升级后读得回来，换一台机器仍能认出原来那一份。其他应用集成按需要单独阅读。

## 个人 Agent 自托管：从选机器到换机器

| 正在解决的问题 | 推荐阅读 |
| --- | --- |
| 第一台机器怎么选，什么程度才值得加组件？ | [选机器与体系取舍](/articles/agent-app-deployment-recovery) → [跑通 Compose、PostgreSQL 和 HTTPS](/articles/agent-app-compose-first-deployment) |
| 网页有了，为什么还不能放心跑后台任务？ | [识别错库与迁移缺口](/articles/agent-app-database-readiness) → [定时触发、任务领取与失败重试](/articles/agent-app-durable-job-queue) |
| 怎样确认发布的是刚刚验证过的版本？ | [核对预发、制品与正式绑定](/articles/agent-app-fixed-preview-release) |
| 出故障先查哪里，原来的报告要怎么找回？ | [按症状排查访问链](/articles/agent-app-connection-diagnostics) → [在隔离库里恢复原样本](/articles/agent-app-postgres-cold-restore) |

示例使用合成数据，不代表已在某个云环境跑通所有步骤，也不等同于 Open ETF Agent 已实现下文的全部外部集成。

<ChapterCatalog category="application" />

[全部文章](/catalog) · [研发工程](/engineering) · [应用与生态集成路线图](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.zh-CN.md)
