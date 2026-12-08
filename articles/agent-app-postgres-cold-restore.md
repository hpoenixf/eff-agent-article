---
title: "个人 Agent 的冷恢复演练：从 PostgreSQL 备份找回原来的报告"
description: "从恢复目标反推备份范围，在隔离环境用原报告、任务、附件和投递身份逐一证明恢复，不把重跑当成读回。"
readingBrief:
  takeaways:
    - "Git 和数据库备份各自只覆盖一部分恢复责任。"
    - "逻辑备份不包含所有集群角色及外部文件。"
    - "恢复验证关闭外部副作用，并按原身份读回而不是重跑。"
  appliesTo:
    - "已有持久化研究报告、任务和通知记录的个人 Agent 运维者。"
  notFor:
    - "生产数据库覆盖恢复、高可用 SLA 或已实测的 RPO/RTO。"
---

# 个人 Agent 的冷恢复演练：从 PostgreSQL 备份找回原来的报告

如果个人研究 Agent 的主机整台失去，远端 Git 可以找回代码，但不能找回用户曾经看到的报告。即使有一份数据库备份，如果不知道要使用哪个 schema、哪种存储权限和哪个报告文件版本，仍然可能无法恢复。

这里设计一个不覆盖原库、不发真实消息的冷恢复演练。假设应用使用 PostgreSQL 保存研究任务、报告版本与投递记录。文件若独立存储，则需要相应版本的受保护备份。

## 先决定恢复到什么时候，不是先决定用哪个命令

假设 08:00 做了一次逻辑备份，08:10 新报告写入，08:20 通知供应商接受请求，08:45 主机丢失。若只有 08:00 的备份，新报告和发送回执都不在里面。应用恢复后找不到发送记录，也不能推出邮件从未发过。这是恢复的关键矛盾：数据库能回到过去，收件箱回不去。案例时间用于说明边界，不代表实测恢复时长。

如果业务可以接受最近一次快照后的缺口，离机逻辑备份是容易演练的起点。如果要恢复更接近故障时刻，先看 [PostgreSQL 基础备份与 WAL 归档](https://www.postgresql.org/docs/17/continuous-archiving.html) 或服务商的时间点恢复，再验证实际保留窗口和一次演练的耗时。逻辑备份本身不是 WAL 回放的基础备份。无论选哪一种，报告引用的附件还要有可读版本；备得更频繁并不能自动补齐另一套文件存储。

## 确定恢复范围与隔离目标

备份之前记录数据库版本、必需扩展、角色配置、应用制品与迁移集合，并选定三个合成 ID：已经保存的报告、已执行任务、已投递通知。记录它们的内容摘要和状态，而不是只统计表行数。

[PostgreSQL pg_dump](https://www.postgresql.org/docs/current/app-pgdump.html)是单数据库逻辑导出，不包含整个集群共享的角色和表空间配置。角色应通过受控配置或独立安全备份恢复；若包含对象存储引用或加密配置，还要验证对应数据和解密能力。备份存放在独立的受保护位置，不和唯一主机一起丢失。

## 在独立空库执行

以下命令使用预先配置并核实的 libpq service 名称，源库只读，目标明确为隔离空库。恢复操作者有必要权限，目标的扩展、版本和应用角色已按要求配置。不要把密码写进命令。仅恢复可信备份。

```sh
umask 077
pg_dump --format=custom --no-owner --file=research.dump "service=research_source"
sha256sum research.dump > research.dump.sha256
sha256sum -c research.dump.sha256
pg_restore --list research.dump
# Only after independently verifying the isolated target is empty:
pg_restore --exit-on-error --single-transaction --no-owner --no-privileges \
  --dbname="service=research_restore_sandbox" research.dump
```

不使用 --clean，不覆盖现有库。--no-owner 和 --no-privileges 使本次恢复由隔离角色拥有对象；实际应用角色的最小权限需要另行设置并验证。恢复脚本成功退出只说明该次数据库操作完成。

### 恢复开关要在第一个进程启动前生效

先从网络和部署配置上去掉真实邮件、Webhook 与模型出口，再启动只负责读回的进程，而不是启动完整服务后到管理界面逐个关掉。因为定时补偿可能在网页出现前已经跑过。保留一次恢复证据：隔离目标身份、备份时间、三类原始 ID、缺失的区间。对 08:00 之后没有收录的发送，返回正式前与可信的外部回执或账本对照，未确认不自动重发。

## 以用户结果验证恢复

在新进程启动前关闭调度、自动通知和模型调用，使用独立环境标记，确保不会读取或写入源库。然后逐项检查：

| 读回对象 | 合格条件 |
| --- | --- |
| 原报告 ID | 版本与内容摘要和备份时一致，访问权限正确 |
| 原任务 ID | 状态与执行身份仍能检查，未知结果不变成 pending |
| 原投递 ID | 已知或未知回执仍存在，不因恢复自动重发 |
| 外部附件 | 对象版本与摘要匹配，下载权限未扩大 |

RPO 是可容忍的恢复点损失，RTO 是可容忍的服务恢复时间。按需要选择备份频率和归档策略；一次逻辑导出的耗时不是已测服务恢复时间。真实 RPO/RTO 应通过完整演练记录，必要时再评估 WAL 归档和时间点恢复。

计算服务恢复时间时，从故障被发现开始，计入找备份、准备环境、恢复、重启和第一条授权业务读回；单独记录各阶段，才知道该加快哪一步。如果只有 `pg_restore` 的计时，结论只能是数据库导入用了多久。

上述演练为独立方案，未访问或恢复真实数据库。Open ETF Agent 已有[部署恢复](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/deployment-recovery.md)文档，继续增强的范围见[应用路线图](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.zh-CN.md)。与[版本发布](/articles/agent-app-fixed-preview-release)一起使用，可区分制品回退和业务数据恢复。
