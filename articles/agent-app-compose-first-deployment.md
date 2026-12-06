---
title: "从零部署个人 Agent：用 Docker Compose、PostgreSQL 和 HTTPS 跑通第一条链路"
description: "从一台 Linux 主机的合成研究服务开始，按数据库最小权限、本机验收、反向代理与重启读回的顺序搭建可解释的部署链。"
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

Open ETF Agent 的受支持安装方式见[项目文档](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/deployment-recovery.md)，不是把本例的 Node 22 服务直接当成其 Runtime。后续简化自托管见[应用路线图](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.zh-CN.md)。
