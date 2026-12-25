---
title: "用 GitHub Issue 启动服务，怎么知道服务器真的执行了？"
description: "GitHub 上只看到请求入队，主机到底领没领？对照两条预发记录，用 Suite 0.4.0 重放一次超时，再检查服务实际启动了哪些角色。"
readingBrief:
  takeaways:
    - "登录页在提交请求前就可能正常，拿它验收后台进程会漏掉故障。"
    - "每次请求带一个新随机值，让旧回执即使版本和环境全对，也过不了这次检查。"
    - "等待超时后先找原请求的结果，别把一次启动悄悄升级成重启。"
  appliesTo:
    - "希望从 GitHub 发起固定运维动作，又想把服务器权限留在主机上的小团队。"
  notFor:
    - "需要从 Issue 运行任意命令，或要靠一个 JSON 文件证明主机身份的场景。"
---

# 用 GitHub Issue 启动服务，怎么知道服务器真的执行了？

> 历史复盘｜正文保留事故当时的状态与结论。今天想理解回执，可做下方固定版本练习；示例不重演生产部署。若入口失效，仅更新导航，不改写原记录。

给自己留一个远程启动按钮，我最初想得很简单。在 GitHub 开一条 Issue，等几分钟，再去看登录页。后来发现，**把开 Issue 这一步删掉，验收照样能过。**

想象一个每天早上生成研究简报的应用。Web 负责展示历史，Worker 负责按时生成下一份。昨晚 Worker 停了，今天打开网页，昨天的简报还在。现在我发出启动请求，再刷新一次，网页当然还是好的。甚至把服务器上负责接收请求的程序关掉，也不影响这个检查。

要让这套办法有用，得让它能回答两个问题。主机看见了我刚才发的那条请求吗？看见以后，它动了哪个进程？

## 谁确认工单完成？

用 Node.js 26.15.1 和 npm，在空的练习目录中运行。首次安装[固定版本包](https://www.npmjs.com/package/@fundlix/suite/v/0.5.1)需要联网，并在此写入包清单和依赖；练习本身只读取合成示例，结果打印到终端，不需要密钥、数据库或模型调用。

```sh
npm init -y
npm install --save-exact --ignore-scripts --no-audit --no-fund @fundlix/suite@0.5.1
./node_modules/.bin/agent-engineering-suite ops status node_modules/@fundlix/suite/skills/aes-ops/example.json --issue 17
```

在返回结果中找工单 17、历史状态 SUCCEEDED 和 source: saved-events。这是读回包里的合成记录，不会启动服务。 这是单独练习，不是下文历史运行的重放。

## 让 Issue 只表达一个动作

[腾讯云自动化助手 TAT](https://cloud.tencent.com/document/product/1340/52695) 可以在实例上执行命令。如果团队已经有云端授权和审计，让一个受限身份调用预先登记的命令很直接。换成 Jenkins，也可以把这件事交给受控的执行节点。我这里更在意另一件事。即使以后换掉 GitHub Actions，谁能启动哪个服务、能启动哪个版本，最后的决定仍在主机上。

[Fundlix 应用路线图](https://github.com/hpoenixf/fundlix/blob/4be1720d128296f9d986f9cf0c65022f9b60ad0c/docs/plan/application-integration-roadmap.zh-CN.md)里提到一个约束，外部事件只能触发预先定义的动作。怎样让这个限制在机器上也生效？下面用一个合成的单机方案拆开讲。应用的公开仓负责构建和验包。运维人员在独立私仓新开一条标题为 `/start stage` 的 Issue。Actions 只登记请求，主机定时向外拉取。这样不用给公开仓云密钥，也不用为了这个按钮开放入站管理端口。代价是多了一段轮询等待，而且接收程序本身得能随主机启动。

```mermaid
flowchart TD
  A["私仓新建 Issue"] --> B{"发起人和动作获准？"}
  B -->|否| C["拒绝登记"]
  B -->|是| D["写入一条限时请求"]
  D --> E["主机拉取并核对本地登记"]
  E --> F["只补启动缺失的角色"]
  F --> G["主机返回本次观察结果"]
  G --> H{"与原请求匹配？"}
  H -->|是| I["报告启动了谁，或原本就在运行"]
  H -->|否| J["结果待确认"]
```

我会把允许的输入写到一眼就能读完。只处理新建事件，核对仓库和发起人的数字 ID，按环境查授权表。标题必须完整匹配 `/start stage` 或 `/start production`，正文为空，标签不参与授权。编辑旧 Issue、加评论、在标题后面追加版本号，都不会生成命令。

[GitHub 的脚本注入说明](https://docs.github.com/en/actions/concepts/security/script-injections)专门列出了 Issue 标题。解析时从事件 JSON 读取，查表得到固定枚举。把标题插进 shell 的 `run` 块，再在里面判断它是否合法，顺序已经晚了。

主机用只读凭据读取受保护分支上的小文件，限制大小、字段和有效期。仓库写权限也要收紧，能绕开审核直接写请求的人，实际上拥有触发权。主机再按环境查本地批准的安装记录。请求里没有安装路径、下载地址、服务名或脚本。要换版本，另走[发版流程](/articles/agent-app-fixed-preview-release)。实际交接见 [Fundlix 部署与运维全景](/articles/fundlix-operations-panorama)。

## 在第一步就可能踩坑

这里有个比网络超时更早的失败。我把「从相邻文件导入一个函数」缩到两行，在空目录里可以复现。下面的命令只创建两个示例文件。

```sh
printf 'VALUE = 42\n' > article_helper.py
printf 'from article_helper import VALUE\nprint(VALUE)\n' > queue.py
python3 -B queue.py
python3 -I -B queue.py
```

第一次打印 `42`，第二次报 `ModuleNotFoundError`。CI 常用的 [Python 隔离模式](https://docs.python.org/3/using/cmdline.html#cmdoption-I) 会从模块搜索路径里去掉脚本所在目录。测试进程能导入函数，真正的入口却可能连登记文件都没写出来。这时去检查服务器权限，查得再仔细也找不到这条请求。

小示例可以从 `Path(__file__).resolve().parent` 确定受信任的代码目录，再显式导入。正式项目也可以把依赖装进固定环境。我保留的回归测试是从另一个工作目录，带上工作流原样使用的 `-I -B` 启动子进程，再读它的退出码和输出。这样连入口一起测到了。

## 用昨天的正确答案考今天的请求

假设第 42 号请求要求启动预发。主机发现 Web 正常，只补了 Worker。回执报告两个角色都已就绪，版本都是 2.0.3，包摘要相同，调度租约有一个。这看起来很有说服力，可昨天成功启动时也能写出同样的话。

我的检查办法是给每个新请求加一段随机值。登记时用安全随机源生成 32 字节，写成 64 个小写十六进制字符。主机读到请求后，对这串字符的 ASCII 文本计算 SHA-256，把摘要带回。接收方保留原请求，按下面的次序检查。

| 检查 | 要排除的情况 |
| --- | --- |
| 环境、Issue 编号、随机值摘要 | 拿错环境，或读到了上次的结果 |
| 创建时间 ≤ 观察时间 ≤ 当前时间，且请求未过期 | 缓存旧值、时钟异常、延迟过长 |
| 两个角色的包摘要分别对照已批准的摘要 | 两边一致，却一起跑在旧包上 |
| 角色就绪、唯一调度租约、实际启动列表 | 只看到了 Web，或把没有动作写成了启动成功 |

这里有两个容易混淆的细节。**随机值只能把回执和请求配对。** 能读到请求的人也能算出摘要。回执要从已认证的渠道取得，例如由受控主机写入的结果端点，校验服务身份、限制读写权限并禁用缓存。公网登录页可以另外探测，不能拿它替代回执。

第二，同一回执在有效期内读两遍，两次都可以匹配。防止重复执行靠主机在写锁内持久记录请求标识和进度。已经完成就返回原结果，执行中断就先核对现场。一个只允许一项在途请求的小系统，可以按环境记录最高已处理编号，同时拒绝迟到的旧编号。要支持并发排队，就为每条请求单独留记录，否则后到的高编号会挤掉前一条。

## 等了十五分钟，主机到底领没领？

我们有一条预发预检，当时在 GitHub 上只能查到登记成功。过了领取期限再去看，仍然没有结果。后来按原登记查主机日志，发现请求在登记后 59 秒就送到了。紧接着，同一个请求文件触发的服务拒绝了输入。那条旧错误日志里没有 Issue 编号，只能靠文件和相邻的唯一一次执行关联。**如果当时把超时记成“无人领取”，排查方向就会从输入格式偏到网络。**

后来我们让主机在接受请求时先写一次进度，开始执行时再写一次，最终回执保留这两个时间。Actions 轮询时补齐没见过的阶段。哪怕操作在两次轮询之间就结束，也能看出主机何时接手。下面是 2026 年 12 月 21 日另一条预发只读检查的脱敏记录，时间均为北京时间。

| 时间 | 事件 | 谁看到了什么 |
| --- | --- | --- |
| 14:59:17 | `QUEUED` | Actions 确认登记，开始等待 |
| 14:59:29 | `CLAIMED` | 主机接受了这条请求，后面的检查仍可能拒绝它 |
| 14:59:29 | `RUNNING` | 主机开始检查 |
| 14:59:36 | `SUCCEEDED` | Actions 核验了这次检查的最终回执 |

这份回执里 Web 和 Worker 都在运行，调度租约只有一个，重启列表为空。它证明检查完成了。要回答“谁被启动了”，还得回到启动操作自己的结果。两端的时钟也各有来源，不能把表里相邻两行的时间差当成精确网络延迟。

## 在自己电脑上重放一次超时

在一个空的 npm 项目里安装 [Suite 0.4.0](https://www.npmjs.com/package/@fundlix/suite/v/0.4.0)。下面用的是包内虚构的第 17 号预检，和前面的现场记录、Python 启动回执各自独立。安装后可以断网运行。

```sh
npm install --ignore-scripts --no-audit --no-fund @fundlix/suite@0.4.0
cli=./node_modules/.bin/agent-engineering-suite
sample=node_modules/@fundlix/suite/skills/aes-ops/example.json
"$cli" ops status "$sample" --issue 17
"$cli" ops doctor "$sample"
```

四条事件都在，`doctor` 返回 0。现在保持前三条不动，把最后一条换成“等待超时”，另存为新文件。

```sh
node -e 'const e = require("./" + process.argv[1])
e[3].status = "UNKNOWN"
e[3].code = "TIMEOUT"
console.log(JSON.stringify(e))' "$sample" > interrupted.json
"$cli" ops doctor interrupted.json
```

这次退出码是 1。输出里 `claim` 仍是 `confirmed`，`lastConfirmed` 仍是 `RUNNING`，`retryAuthorized` 为 `false`。值班的人知道主机已经动手，可以沿原请求找结果。若只有排队记录，领取状态才是 `unobserved`。只有登记方明确确认无人领取，才能写成 `EXPIRED`。这套主机没有提供这种证明。

查自己的请求时，打开原 Issue 对应的 Actions 作业，包括失败作业。把含 `Ops event ` 行的日志保存到本地，运行 `"$cli" ops status job.log --issue 17`，把 17 换成自己的编号。先核对环境和操作，再按 `requestId` 看每一组。文件缺失或事件顺序不合法时，`doctor` 返回 2。[解析器](https://github.com/hpoenixf/agent-engineering-suite/blob/npm-v0.4.0/skills/aes-ops/scripts/ops.mjs)只检查保存下来的记录，来源和时效仍要回原作业核实。

## 日志里全是成功，为什么还不能说换版完成？

沿用上面的终端，换成包内虚构的生产 Issue 42。先读完整记录，再把交接事件全部删掉，看看最后两条命令会怎么判断。

```sh
file=node_modules/@fundlix/suite/skills/aes-ops/production.json
"$cli" ops production "$file" --issue 42
node -e 'const rows = require("./" + process.argv[1])
console.log(JSON.stringify(rows.filter(r => r.operation !== "handoff")))' "$file" > checks-only.json
"$cli" ops doctor checks-only.json
"$cli" ops production checks-only.json --issue 42
```

完整示例返回 `complete: true`。删掉交接后，`doctor` 仍返回 0，因为文件里剩下的两项都成功了。最后一条命令却返回 1，指出 `firstUnconfirmed: "handoff"`。是导出时漏了一段，还是工作流根本没登记交接？仅靠这份文件分不出来，得回原作业查。

新流程在同一条生产 Issue 下依次产生 `release-check`、`preflight` 和 `handoff`。过去分两张 Issue 操作的记录用 `ops status` 分开看。即便完整示例也会显示 `liveVerified: false`。要确认现场，还要查主机回执里的双角色、包摘要、单租约和入口。

## 试着只改一个值

[离线示例和操作说明](https://github.com/hpoenixf/fundlix/tree/f9a5309444f4190e4b05f9168b2851f34be9bae9/examples/start-receipt)里有两个 Python 文件，下载到同一空目录即可。示例自定义了一种教学格式，有效期取 15 分钟，不需要 GitHub 账号或云主机。

```sh
python3 -I -B test_verify.py -v
```

按示例说明跑一遍手动对照，第一轮得到 `started`，退出码为 0。第二轮保留整份回执，连 Issue 编号都不改，只替换请求中的随机值，得到 `unconfirmed`，退出码为 1。这是故意构造的错配。换成新的一次正常请求，若两个角色本来就健康，主机应报告 `already-running`，启动列表为空。

我最愿意在按钮旁边保留的状态，恰好是「还不知道」。主机可能已经拉起了 Worker，只是回执还没送到。此时界面应保留原请求编号，允许继续查结果。自动补发一次 restart，反而会打断刚刚恢复的任务。

下一步还有个更棘手的问题。就算主机确实启动了 Worker，[怎么知道今天的简报只生成了一次](/articles/agent-app-durable-job-queue#web-挂了-为什么要让-worker-继续跑)？
