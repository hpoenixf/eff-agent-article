---
title: "从零部署个人 Agent：用 Docker Compose、PostgreSQL 和 HTTPS 跑通第一条链路"
description: "从空 Linux 主机搭建可读回合成报告的最小栈，并用重启、错库和代理故障区分进程健康、应用就绪与业务交付。"
readingBrief:
  takeaways:
    - "先跑通本机数据库读回，再开放受控 HTTPS。"
    - "数据库只在内部网络，应用不使用初始化管理员。"
    - "证书、应用就绪和真实读回分别验收。"
  appliesTo:
    - "首次在云主机自托管个人研究服务的开发者。"
  notFor:
    - "真实云环境认证、完整 Agent 安装脚本或高可用集群设计。"
---

# 从零部署个人 Agent：用 Docker Compose、PostgreSQL 和 HTTPS 跑通第一条链路

我准备搭建一个长期运行的个人研究助手时，会先部署一个不调用模型的极小服务：访问一个报告接口，返回数据库里真实存在的一条合成记录。这样第一天就能分清主机、网络、数据库、应用和 HTTPS，而不必同时排查模型密钥与工具权限。

下面是独立教学项目，未在本次任务中运行云端部署。命令仅在新建空目录及有权使用的测试主机上执行。可以使用腾讯云或其他 Linux VM；根据实际内存、磁盘、并发与备份要求选实例，不把示例配置当成承载量承诺。

<span id="一个人如何低成本部署自己的-ai-agent"></span>

## 用最短路径完成一次真实业务

先写下这次部署必须留下的三件东西：一个能重新打开的报告 ID、一条有明确结果的任务记录、一个能定位到实际版本的发布回执。报告保存后才考虑发通知。只显示模型输出、只返回 HTTP 200，或者只在进程日志里写「已完成」，都不能让读者隔天打开原文。

| 先选什么 | 什么条件下够用 | 什么迹象说明该换 |
| --- | --- | --- |
| 一个 Linux 实例 | 允许计划内停机，能承担同时丢失 Web 和数据库的时间 | Web 与后台持续争用内存，或单机故障的恢复时间不再可接受 |
| 同机 PostgreSQL | Web 与 worker 需要共同协调事务 | 需要独立扩容、跨主机写入、独立数据库维护窗口或更细的恢复点 |
| Compose 或宿主服务管理 | 操作者能说明每个组件如何启动、获取配置、保留数据 | 需要协调多台主机或跨故障域调度，而不是单纯想统一命令 |
| 一个受保护的 HTTPS 入口 | 浏览器经代理访问应用，数据库不直接暴露给公网 | 认证边界、独立域名或流量治理已有实际需求 |

选腾讯云轻量应用服务器还是更通用的云虚拟机，不应从促销价开始。先写清需要的地域、访问方向、磁盘增长、备份位置和维护时间。若平台给定套餐已满足网络与容量需求，选套餐节省操作；需要独立的私有网络、磁盘和安全组编排时，再选可配置程度更高的形态。地域先按实际客户端验证延迟与可达性；模型请求的网络路径另测，网页打开快并不代表调用模型快。报价、带宽与地区要求以购买时的官方说明为准。

容量从一个合成负载出发：一个 Web 页面读历史、一个后台任务解析 PDF、同一时刻数据库写通知记录。分别测空载、重启后首次访问和任务重叠时的内存、CPU、磁盘及响应。每天两份合成报告时，如果每份正文、图表和原始材料合计 8 MB，保留 90 天约 1.44 GB，还要加数据库索引、日志、构建层、备份临时空间与余量。这个数字不是推荐规格；它说明经常被忽略的是保存的原始材料和图，不是页面访问次数。不要等到磁盘满了才发现同机备份还要额外占一份空间。

原始导览曾比较 SQLite 与 PostgreSQL。SQLite 仅为旧版本的历史选型，已退役；本文的 Fundlix 路径不承诺 SQLite 兼容。

## 为什么第一天只部署一条静态研究记录

样本编号从这里开始固定为 `sample-001`。整个练习没有模型、邮件和外部数据源：如果返回不正确，就能把问题限定在网络、运行配置、数据库或权限。首次跑通后才加真实研究服务，并用同样的 ID 读回规则替换样本。别用「前端显示了一段文字」代替这次验收；前端完全可能显示来自缓存的旧结果。

下面采用 **宿主 Caddy → 回环地址上的 App → Compose 内部 PostgreSQL**。如果 Caddy 也放到同一个 Compose 网络，应改为按服务名转发；容器自己的 `127.0.0.1` 不指向另一个容器。两种做法都成立。这里把代理留在宿主，目的是保留本机直查和外部 HTTPS 两个入口，排障时可以比较，不是在宣称宿主进程更安全或更快。

## 先准备最小的应用

安装受支持的 Docker Engine 和 Compose 插件。新建目录，保存以下文件。数据库与应用用 Compose 默认内部网络通信；仅把应用端口绑定到主机回环地址，数据库不设置 ports。

将以下内容保存为 compose.yaml：

```yaml
services:
  db:
    image: postgres:17
    environment:
      POSTGRES_DB: research_demo
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: ${DB_ADMIN_PASSWORD:?set DB_ADMIN_PASSWORD}
      APP_DB_PASSWORD: ${APP_DB_PASSWORD:?set APP_DB_PASSWORD}
    volumes:
      - db-data:/var/lib/postgresql/data
      - ./init.sh:/docker-entrypoint-initdb.d/10-init.sh:ro
    healthcheck:
      test: ["CMD", "pg_isready", "-h", "127.0.0.1", "-U", "postgres", "-d", "research_demo"]
      interval: 5s
      timeout: 3s
      retries: 12
  app:
    build: .
    environment:
      PGHOST: db
      PGDATABASE: research_demo
      PGUSER: research_app
      PGPASSWORD: ${APP_DB_PASSWORD:?set APP_DB_PASSWORD}
    depends_on:
      db:
        condition: service_healthy
    ports:
      - "127.0.0.1:8080:8080"
volumes:
  db-data:
```

初次初始化使用独立的管理员，应用只需要读取合成报告。保存 init.sh：

```sh
#!/bin/sh
set -eu
psql -v ON_ERROR_STOP=1 -U postgres -d research_demo \
  -v app_password="$APP_DB_PASSWORD" <<'SQL'
CREATE ROLE research_app LOGIN PASSWORD :'app_password';
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
CREATE TABLE demo_report(id text PRIMARY KEY, title text NOT NULL);
INSERT INTO demo_report VALUES ('sample-001', 'Synthetic research report');
GRANT CONNECT ON DATABASE research_demo TO research_app;
GRANT USAGE ON SCHEMA public TO research_app;
GRANT SELECT ON demo_report TO research_app;
SQL
```

保存 package.json：

```json
{"private":true,"type":"module","dependencies":{"pg":"8.13.3"}}
```

保存 Dockerfile：

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --ignore-scripts
COPY server.mjs ./
USER node
CMD ["node", "server.mjs"]
```

保存 server.mjs：

```js
import http from 'node:http'
import pg from 'pg'
const pool = new pg.Pool({ max: 2, connectionTimeoutMillis: 3000 })
pool.on('error', () => console.error('idle database connection lost'))
http.createServer(async (req, res) => {
  res.setHeader('Content-Type', 'application/json')
  if (req.url === '/health') {
    res.end(JSON.stringify({ ok: true }))
    return
  }
  if (req.url !== '/ready' && req.url !== '/report') {
    res.writeHead(404).end('{}')
    return
  }
  try {
    const { rows } = await pool.query(
      'SELECT id, title FROM demo_report WHERE id = $1', ['sample-001']
    )
    if (rows.length !== 1) throw Error('Missing sample')
    res.end(JSON.stringify(req.url === '/ready' ? { ok: true } : rows[0]))
  } catch {
    res.writeHead(503).end(JSON.stringify({ ok: false }))
  }
}).listen(8080, '0.0.0.0')
```

这里使用 Node HTTP 和 PostgreSQL 驱动，让接口确实查询数据库。它没有应用登录，不要把它作为私人研究报告接口直接公开。教学例子固定主要依赖版本但不是完整可复现制品，实际发版应提交依赖锁、固定镜像 digest 并使用受控构建。

### 启动顺序、首次初始化和日常迁移不是一件事

[Compose 的启动顺序说明](https://docs.docker.com/compose/how-tos/startup-order/)里，`service_healthy` 等待的是指定的健康检查。这里的 `pg_isready` 用来观察服务器是否接收连接，并不能证明应用账号、必需表和样本都对。因此应用会再用自己的身份走真实查询。依赖服务在运行后失效时，启动顺序也不会替你做恢复；就绪检查和连接重建还得由应用承担。

数据库镜像的初始化目录只针对首次创建数据目录。本例把建角色、建表和插入样本塞进同一步，是因为只有一个可丢弃的数据集。部署真实应用时，先安排迁移责任和运行责任，再用明确的迁移流程升级已有库；把改好的脚本放回初始化目录，并不会给历史数据卷补齐 schema。应用登陆名、数据库名与环境身份也不能互相替代；两个库可能同名。详见[数据库就绪](/articles/agent-app-database-readiness)。

## 本机验收，再开放 HTTPS

以下命令生成两个互不相同的演示密码。将 .env 同时加入 .gitignore 和 .dockerignore，不打印实际值；已有数据库的数据卷不会重新运行初始化脚本，更换环境变量也不会自动轮换已存在角色密码。

```sh
umask 077
printf 'DB_ADMIN_PASSWORD=%s\nAPP_DB_PASSWORD=%s\n' \
  "$(openssl rand -hex 24)" "$(openssl rand -hex 24)" > .env
chmod +x init.sh
docker compose up --build -d
curl --retry 10 --retry-connrefused --retry-delay 1 -fsS http://127.0.0.1:8080/health
curl -fsS http://127.0.0.1:8080/ready
curl -fsS http://127.0.0.1:8080/report
```

预期健康与就绪返回 ok，报告返回 sample-001 和 Synthetic research report。重启 app 后再读取原记录；若要清理，先核对当前 Compose 项目和持久数据，不使用删除卷的命令处理日常重启。

下一步在宿主安装 Caddy，使用自己控制的域名，把 DNS 指向测试主机，按需开放 TCP 80 和 443。SSH 只允许可信来源。对存在备案或接入要求的地区，先完成适用要求。

```caddyfile
research.example.com {
    reverse_proxy 127.0.0.1:8080
}
```

将 research.example.com 换成实际授权测试域名。按照 [Caddy HTTPS 指南](https://caddyserver.com/docs/quick-starts/https) 启动代理，并保证证书数据目录持久化。公网练习只包含合成记录；加入真实报告前必须增加应用认证和下载权限。

外部客户端分别检查 HTTPS 证书、/health、/ready、/report。健康能通但就绪失败时查库和权限；本机接口能通而公网 502 时查代理及监听。不要因 502 就重置数据库。

## 三个反例比一次「部署成功」更有用

1. **只重启 App。** 等 `/ready` 恢复后，用 `/report` 检查同一 ID 与原始内容；不要只确认页面又能打开。
2. **在演示栈内暂时停数据库。** `/health` 仍应响应，`/ready` 和 `/report` 则应失败。在 PostgreSQL 重新接受连接后再检查报告。此例只有连接建立超时，不是为每条查询设置完整的截止时间；生产应另设有界查询和上游请求预算。
3. **从外部和本机各测一次。** 如果本机业务读回正常而外部返回 502，先判定 DNS、证书、代理到上游各到哪一步；若本机就无法读回，先修 App 和数据库。选正式域名以后也不要复制真实数据到无认证的样本服务。

这些练习没有验证任何现有云端部署。单主机也让 Web、数据库与代理处于同一故障域。下一步用同一 ID 做[冷恢复演练](/articles/agent-app-postgres-cold-restore)。

Fundlix 的受支持安装方式见[项目文档](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/deployment-recovery.md)，不是把本例的 Node 22 服务直接当成其 Runtime。后续简化自托管见[应用路线图](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.zh-CN.md)。

## 预发究竟验证了什么

把交付分成三个跃迁：从源码变成制品，从制品变成实际运行版本，从运行版本变成可重新读取的用户结果。预发有价值，是因为它在隔离条件下证明第三步，而不是因为它有个独立子域名。只要预发共用正式数据库、用户身份或邮件目标，就不能用它随意试重启、迁移和补跑。

在 [固定预发与正式发布](/articles/agent-app-fixed-preview-release) 里，把源码 SHA、制品摘要和环境绑定分别核对。优先提升同一份已验证制品；若平台必须重建，则承认是第二份制品，并在正式入口重新跑最短业务路径。即使两个归档的摘要一致，预发选用的目标库和发信开关也不能自动证明生产正确。

## Git 之外还需要恢复什么

同一个「昨日报告不见了」有两种完全不同的处理方式：如果服务连到了另一份数据库，修正绑定并打开原 ID；如果原库真的不可用，从备份中找原来的版本。它们都不是重跑模型。重跑不仅可能改结论，还会产生新的任务和费用；上一次邮件是否已经发送，重跑也回答不了。

建议把同一条样本带过四关：首次部署读回它；发布后用新进程读回它；排障故意连到错库，确认服务能区分；隔离恢复后不调用模型、也不发送消息，仍按原 ID 读回它。任一关做不到就先修那一关，不急着买更复杂的基础设施。

[翻修前的完整原稿](https://github.com/hpoenixf/fundlix-article/blob/c8115bbb77f780309401a2de43edfdb1c2b5059d/articles/agent-app-deployment-recovery.md)
