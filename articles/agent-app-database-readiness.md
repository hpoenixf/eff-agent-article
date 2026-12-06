---
title: "Agent 的数据库选型：连得上，为什么还不能开始研究？"
description: "从单机 SQLite 到托管 PostgreSQL，解释连接池、迁移权限和数据库归属，设计能防止误连旧库的就绪检查。"
readingBrief:
  takeaways:
    - "SQLite 与 PostgreSQL 的选择取决于写入并发、宿主和恢复契约。"
    - "短事务消费者与依赖会话的迁移不能不加区分地共用连接方式。"
    - "健康、就绪和真实报告读回是三种不同检查。"
  appliesTo:
    - "准备部署长期运行研究任务或迁移数据库的个人 Agent 开发者。"
  notFor:
    - "数据库品牌性能排名或已完成的云环境迁移认证。"
---

# Agent 的数据库选型：连得上，为什么还不能开始研究？

假设我将一个只在笔记本运行的个人研究工具部署到云主机。网页已经可以访问，数据库也能执行 SELECT 1，但昨天的报告突然不见了。可能的原因是应用成功连到了另一个库，而不是模型生成失败。

本文用合成数据库与研究任务讨论设计，不把示例当成已经完成的生产迁移。

## 先决定数据的生命周期

| 情况 | 起点 | 额外需要考虑 |
| --- | --- | --- |
| 单机、低并发、固定磁盘 | SQLite | 文件路径、备份、并发写入与恢复 |
| 多进程 worker、多个应用实例 | PostgreSQL | 连接数、事务、迁移与恢复 |
| Serverless Web + 持久 worker | 托管 PostgreSQL | 短连接池、独立 worker 数据源及执行预算 |

SQLite 并非只能教学使用。它避免一个额外的数据库服务，但需要实际宿主上的持久磁盘和受支持的并发模型。PostgreSQL 适合多个进程协调任务，不意味着从 SQLite 拷贝表结构就完成了迁移。报告身份、任务状态、权限、外部执行回执以及旧结果读回都必须一起验证。

## 三种连接入口并不是三个数据库

同一个 PostgreSQL 服务可能提供直连、会话连接池和事务连接池。以 [Supabase 官方连接说明](https://supabase.com/docs/guides/database/connecting-to-postgres) 为例，短生命周期函数适合事务池；共享事务池不支持跨事务的会话级状态，也限制命名预处理语句。迁移、备份恢复优先使用直连；若使用会话池，确认工具及网络路径支持该连接语义。

Web 实例内的应用连接池与数据库服务侧连接池是不同层。假设 20 个热实例，每个都默认保留 10 条连接，潜在客户端连接数就是 200，而不是 10。这只是容量估算，实际利用率要测量。先限制每实例连接数，观察争用再增加，不靠无限重连掩盖耗尽。

## 让就绪接口回答正确的问题

设计一张由迁移角色维护、应用角色只读的部署标记表，以及应用需要的 schema migration 表。以下 SQL 为合成合同示例，表由部署流程创建，不依赖某个现成项目的内部结构：

```sql
SELECT environment_id FROM deployment_identity;
SELECT version FROM schema_migrations;
```

应用将返回的唯一环境标记、迁移集合与该发布版本受控配置中的预期值比较。TLS 使用可信证书并核对主机名。标记不替代正确的连接凭据和网络隔离；更不能因为值不对就让应用自动修改数据库身份。

| 检查 | 预期结果 |
| --- | --- |
| 进程健康 | HTTP 进程可响应，不依赖外部库 |
| 应用就绪 | 目标库正确、必需迁移齐全、应用角色可执行必要读操作 |
| 用户路径 | 按原任务和报告 ID 读取正确内容，worker 领取合成任务 |

预发用独立数据库和秘密配置。迁移角色与应用角色分开，避免 Web 服务为了检查 schema 而拥有管理员权限。就绪响应只返回通用状态，不公布连接串或内部主机名。

## 设计一个会故意失败的验收

准备两个隔离的测试库：同一 schema，但环境标记不同。先让应用连对库，记录报告 ID；换成另一库后应拒绝就绪，即使 SELECT 1 通过。再移除一个必要迁移标记、撤销读取权限、重启 worker，分别检查错误是否可定位。所有测试不需要真实持仓。

Open ETF Agent 已有[托管 PostgreSQL 文档](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/hosted-project-postgres.md)；上述表和接口是独立设计，不声称当前实现采用这些名字。自托管和观测增强列在[应用路线图](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.zh-CN.md)，与[可靠后台队列](/articles/agent-app-durable-job-queue)的任务身份保持一致。
