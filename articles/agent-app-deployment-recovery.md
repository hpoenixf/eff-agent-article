---
title: "一个人如何低成本部署自己的 AI Agent"
description: "从单机起步，分清源码、制品、环境与持久数据，建立最小部署、升级和恢复链。"
readingBrief:
  takeaways:
    - "先完成一个真实用户路径，再增加基础设施。"
    - "预发和正式需要核对制品及环境绑定，而不只是 Git SHA。"
    - "恢复数据需要隔离读回，不能只证明代码可重建。"
  appliesTo:
    - "准备自托管个人 Agent 的开发者。"
  notFor:
    - "云厂商价格比较或高可用性能认证。"
---

# 一个人如何低成本部署自己的 AI Agent

设想我的个人研究 Agent 每天生成早报，关掉笔记本电脑后仍能运行。首先要回答的不是选择哪一种容器编排平台，而是换一台机器后，昨天的报告和任务能不能继续打开？下面是个人自托管的设计练习，案例与验收均为合成方案，不声称某个云环境已经通过实测。

## 用最短路径完成一次真实业务

| 职责 | 起步方案 | 何时增加复杂度 |
| --- | --- | --- |
| 应用与后台 | 单台 Linux 主机、Web 进程、受监督 worker | 并发或隔离超过单机承载 |
| 数据 | SQLite 或独立 PostgreSQL | 多进程、远程访问和恢复需求明确 |
| 入口 | HTTPS 反向代理、应用认证 | 多区域流量治理有实际需求 |
| 外部服务 | 受控 adapter | 独立预算、限流与供应商替换 |

数据库不直接开放公网，模型密钥留在服务端。先以合成账号提交研究任务，验证报告重启后仍能按原 ID 打开；HTTPS、认证和下载单独检查。

## 预发究竟验证了什么

源码提交、不可变构建制品和环境绑定是三个对象。同一 Git SHA 不证明两个环境使用了同一制品，更不证明数据库和后台开关一致。兼容环境优先提升预发已验证的制品；平台若要求重新构建，记录两个制品并分别验收，不宣称字节一致。

可以在 Linux 空目录中演练：

```sh
printf 'sample release\n' > demo-release.txt
sha256sum demo-release.txt > demo-release.sha256
sha256sum -c demo-release.sha256
printf 'changed\n' >> demo-release.txt
sha256sum -c demo-release.sha256
```

预期第一次通过、第二次失败；这是字节比较的未执行示例，不证明真实应用发布或构建来源可信。部署回执记录实际启动制品、数据库归属与用户路径；预发与正式隔离数据和通知目标。

## Git 之外还需要恢复什么

Git 能恢复代码，却不知道昨天哪条提醒已发送、哪份报告已完成。受控备份保存任务、报告版本和外部效果回执。参照 [PostgreSQL 备份说明](https://www.postgresql.org/docs/current/backup.html)，根据可容忍数据丢失量选择备份频率。恢复到隔离库后关闭调度及外发，按原 ID 读回报告、任务和投递记录，测量恢复时间。不要用补跑代替读回。

故障定位按入口、数据库、worker、业务读回逐层检查，一个 HTTP 200 不代表全部成功。Open ETF Agent 已有[部署恢复文档](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/deployment-recovery.md)，后续自托管增强见[应用路线图](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.zh-CN.md)。
