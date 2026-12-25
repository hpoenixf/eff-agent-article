---
title: "First Personal Agent Deployment with Docker Compose, PostgreSQL and HTTPS"
description: "Start on a blank Linux host, make a synthetic report survive restart, and distinguish liveness, readiness, and delivery with failure exercises."
readingBrief:
  takeaways:
    - "Verify local database readback before exposing controlled HTTPS."
    - "Keep the database internal and do not run the application as its initialization administrator."
    - "Check certificates, readiness and actual readback independently."
  appliesTo:
    - "Developers self-hosting a personal research service for the first time."
  notFor:
    - "A certified cloud deployment, complete Agent installer or highly available cluster design."
---

# First Personal Agent Deployment with Docker Compose, PostgreSQL and HTTPS

Before deploying a persistent personal research Agent, I would deploy a tiny service that does not call a model: a report endpoint returning a synthetic record actually stored in a database. This isolates host, network, database, application and HTTPS failures before model keys or tool permissions enter the picture.

This standalone teaching project has not been run on a cloud host in this task. Use a new empty directory and an authorized test host. Tencent Cloud or another Linux VM is suitable; size it for actual memory, disk, concurrency and recovery requirements rather than treating example settings as capacity evidence.

<span id="deploying-a-personal-ai-agent-without-building-a-platform"></span>

## Complete one useful path with minimal infrastructure

Start with three things the deployment must leave behind: a report ID that works again tomorrow, a job record with a meaningful outcome, and a receipt identifying what actually ran. Send notifications only after the report is saved. A model response, an HTTP 200, and a line saying “finished” in a process log are all useful signals; none can reopen the original report.

| First choice | When it is enough | What should make you reconsider |
| --- | --- | --- |
| One Linux instance | Planned downtime is acceptable and you can recover both the web app and database together | Sustained contention or a host recovery time you can no longer tolerate |
| PostgreSQL on the host | Web and worker processes need coordinated transactions | Independent scaling, cross-host writes, separate maintenance, or finer recovery points |
| Compose or native service supervision | You can explain how each component starts, receives config, and preserves state | You need to coordinate multiple hosts or failure domains, not just unify a few commands |
| One protected HTTPS entry point | The proxy exposes the application and the database remains private | Separate identity boundaries, domains, or traffic policies are actual requirements |

When comparing a Tencent Cloud bundled instance with a general-purpose VM, start with the region, network paths, disk growth, backup location, and maintenance window instead of a promotional price. A bundle is less work when its limits match your needs; use the more configurable option when independent networking, storage, or firewall controls matter. Measure reachability and latency from the people who will use it, and check the model-provider path separately. A responsive page says little about the upstream model connection. Consult the provider's current terms for price, bandwidth, and local requirements.

Size from a representative synthetic overlap: one browser reads history, one job parses a PDF, and the database writes a delivery record. Measure idle operation, the first request after restart, and overlap; watch memory, CPU, disk and response times. Two sample briefs per day, at 8 MB each including text, charts and source documents, come to roughly 1.44 GB for 90 days before indexes, logs, image layers, temporary backup space, and headroom. That is not an instance recommendation. It illustrates why retained documents and charts can matter more than visitor counts. The host also needs room to create a backup before that backup can leave it.

The earlier guide compared SQLite and PostgreSQL. SQLite is retired and appears only as a historical choice; no Fundlix SQLite compatibility is promised here.

## Why deploy only one static research record on day one?

Fix the sample ID to `sample-001`. There is no model, mail provider, or external data source in the exercise: a bad response narrows the investigation to the network, runtime configuration, database, or permissions. Add the actual research service only after this works and keep the same readback rule. A paragraph in the UI could just be an old cached result.

The route is **host Caddy → loopback-bound app → PostgreSQL on the Compose network**. If you containerize Caddy in that network, proxy to the app's service name instead; a container's own `127.0.0.1` does not reach another container. Both are valid designs. Keeping the proxy on the host here gives you a direct local request to compare with external HTTPS, not a claim that a host process is faster or more secure.

## Prepare the smallest application

Install supported Docker Engine and the Compose plugin. Create the following files. The database and app use Compose's internal network. Only the app port is mapped to host loopback; the database has no published ports.

Save as compose.yaml:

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

Initialize with a separate administrator while giving the application read access only to the synthetic report. Save init.sh:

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

Save package.json:

```json
{"private":true,"type":"module","dependencies":{"pg":"8.13.3"}}
```

Save Dockerfile:

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --ignore-scripts
COPY server.mjs ./
USER node
CMD ["node", "server.mjs"]
```

Save server.mjs:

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

Node HTTP and a PostgreSQL driver ensure the endpoint really queries the database. There is no application login: never expose private reports through it. This teaching example pins major dependencies but is not a fully reproducible artifact; production builds should commit a lockfile, pin image digests and use controlled builds.

### Startup ordering, first initialization, and ordinary migrations solve different problems

[Compose startup ordering](https://docs.docker.com/compose/how-tos/startup-order/) describes how `service_healthy` waits for the configured health check. Here, `pg_isready` indicates that the server accepts connections, not that the application role, required table, or sample is correct. The app uses its own credentials for the query. Startup ordering also does not recover lost dependencies after startup; the app needs readiness and reconnection behavior of its own.

The database image's initialization directory is for a new data directory. The exercise bundles role creation, table creation, and seeding because the dataset is disposable. In a real deployment, separate migration authority from runtime authority and run deliberate migrations. Editing the init script does not update an already initialized volume. A login role, database name, and environment identity are separate checks: two databases can have the same name. See [database readiness](/en/articles/agent-app-database-readiness).

## Verify locally before exposing HTTPS

Generate two distinct demo passwords. Add .env to both .gitignore and .dockerignore before building; do not print real values. An existing database volume does not rerun initialization scripts, and changing environment variables does not rotate existing role passwords.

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

Health and readiness should return ok; the report should return sample-001 and Synthetic research report. Restart the app and read the original record. Before cleanup, verify the Compose project and persistent data; do not delete volumes during routine restart.

Next install Caddy on the host, use a domain you control, point DNS at the test host, and allow ports 80 and 443 as required. Restrict SSH to trusted sources. Complete any applicable regional registration requirements before public access.

```caddyfile
research.example.com {
    reverse_proxy 127.0.0.1:8080
}
```

Replace research.example.com with an authorized test domain. Start the proxy following the [Caddy HTTPS guide](https://caddyserver.com/docs/quick-starts/https), and persist certificate data. The public exercise contains synthetic records only; add application authentication and download authorization before using real reports.

From an external client, check the certificate, /health, /ready and /report separately. If health passes but readiness fails, inspect database and permissions. If loopback works but public requests return 502, inspect the proxy and listener rather than resetting the database.

## Three counterexamples beat one successful deployment

1. **Restart the app only.** Wait for `/ready`, then check the same ID and payload at `/report`. Loading the UI again is not the test.
2. **Briefly stop PostgreSQL in the disposable stack.** `/health` should still respond, while `/ready` and `/report` should fail. Check the report again after the database accepts connections. This example bounds connection acquisition, not the duration of every query; separately limit queries and upstream requests in a real app.
3. **Try the external and local paths.** A local report that works alongside an external 502 sends you to DNS, certificates, or proxy-to-upstream routing. A broken local report sends you to the app and database first. Never copy real data into the unauthenticated sample service, even once it has a domain.

These exercises do not verify any existing cloud deployment. A single host puts the web app, database and proxy in one failure domain. Take the same ID into [cold recovery](/en/articles/agent-app-postgres-cold-restore).

For supported Fundlix installation, see its [deployment recovery documentation](https://github.com/hpoenixf/fundlix/blob/main/docs/deployment-recovery.md); this Node 22 example is not its Runtime. Further self-hosting work is in the [application roadmap](https://github.com/hpoenixf/fundlix/blob/main/docs/plan/application-integration-roadmap.md).

## What did staging actually verify?

Delivery crosses three boundaries: source becomes an artifact, an artifact becomes a running service, and a running service produces a result someone can reopen. Staging earns its keep by proving the last boundary in isolation, not by getting a subdomain. A stage that shares production data, identity, or mail recipients is unsafe for freely testing restarts, migrations, and retries.

The [release identity guide](/en/articles/agent-app-fixed-preview-release) separates source SHA, artifact digest, and environment binding. Promote the verified artifact where possible; if the platform rebuilds, record the second artifact and repeat the short user-path check against the live entry point. Byte equality does not establish which database or outbound settings production uses.

## Recover more than Git

“Yesterday's report disappeared” has two very different answers. If the app points at the wrong database, correct the binding and reopen the original ID. If the original storage is gone, restore the original version from backup. Neither calls for rerunning the model. A rerun may change the conclusion, create a second job, and cost more; it cannot tell you whether the earlier email already went out.

Carry one sample through four gates: read it after the first deployment; read it in a new process after promotion; deliberately connect to the wrong database and prove the app notices; recover it in isolation without making model calls or sending messages. Fix the first failed gate before buying a more elaborate platform.

**Choose the next guide by the question you face.** Use [database readiness](/en/articles/agent-app-database-readiness) for a connection that is not enough; [background jobs](/en/articles/agent-app-durable-job-queue) for schedules and execution; [connection diagnostics](/en/articles/fundlix-operations-panorama#when-an-agent-server-is-unreachable-separate-console-ssh-git-and-application-failures) for a broken path; and [cold recovery](/en/articles/agent-app-postgres-cold-restore) for bringing reports, attachments and delivery records to another environment. For supported Fundlix installation, use its [public deployment documentation](https://github.com/hpoenixf/fundlix/blob/main/docs/deployment-recovery.md). The [application roadmap](https://github.com/hpoenixf/fundlix/blob/main/docs/plan/application-integration-roadmap.md) distinguishes current support from planned work.

[Full earlier edition](https://github.com/hpoenixf/fundlix-article/blob/c8115bbb77f780309401a2de43edfdb1c2b5059d/en/articles/agent-app-deployment-recovery.md)
