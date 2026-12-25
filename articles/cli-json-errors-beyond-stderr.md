---
title: "CLI 返回了 JSON，为什么自动化还是读不懂？"
description: "用两个无需模型的失败例子，把终端中混在一起的退出码、标准输出与标准错误分开。一次 Node.js 告警足以解释为什么不能直接解析整个 stderr。"
date: 2026-12-20
readingBrief:
  takeaways:
    - "先看退出码，再选择解析哪条输出流；不要把终端里相邻的文字当成一个 JSON 文档。"
    - "错误记录应由命令自己定义，运行时仍可能另写告警。调用方按协议版本取记录，打包测试则应更严格地发现意外输出。"
    - "读回失败不等于请求没发出。对于可能调用外部模型的命令，应该先核查原 Run，而不是看到非零退出码就重发。"
  appliesTo:
    - "在定时作业、Node.js 包装器或研究助手里调用命令行程序，并按结果继续处理。"
  notFor:
    - "给所有第三方命令规定一套通用退出码，或证明线上模型成功完成过某个任务。"
---

# CLI 返回了 JSON，为什么自动化还是读不懂？

> **Fundlix v2.2.2 公开模块 · CLI：** 现行 CLI 保留历史示例入口，并把普通 Agent 入口与真实研究提交区分开。JSON 输出是调用者协议，不应通过 stderr 的最后一行猜测任务状态；检索实作可在进程退出后按原来源回读。 [固定源码](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/cli.mjs) · [对应测试](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/v04-cli.test.mjs)。此处为源码与测试定位，不是新一轮实测或生产验收。


一个脚本请求读取不存在的报告，拿到非零退出码，便去解析命令的错误输出。它原本想告诉用户「这份报告不存在或无法读取」，最后却抛出自己的 JSON 语法错误。第一处失败是业务结果。第二处失败把第一处盖住了。

在终端里，人会自然地跳过一行 Node.js 告警，去看下一行的业务错误。脚本没有这个常识。Fundlix 在 1.8.0 把结构化错误带进独立 CLI，到了 [1.9.0 的包说明](https://github.com/hpoenixf/fundlix/blob/v1.9.0/packages/cli/README.md)，有一句值得单独拿出来：Node 自己也可能向标准错误流写字。**应用恰好写出一条 JSON，不表示整条流恰好是一份 JSON。**

## 亲手制造两个便宜的失败

在一个新目录里，安装固定版本 `npm install --no-save @fundlix/cli@1.9.0`。以下用安装好的程序，免得包管理器下载时的提示也混进观察结果。两个例子都不发模型请求：

```sh
cli=./node_modules/.bin/fundlix

"$cli" read --json >result.out 2>diagnostic.err
printf 'exit=%s\n' "$?"
wc -c <result.out
cat diagnostic.err

"$cli" read 00000000-0000-0000-0000-000000000000 --json >result.out 2>diagnostic.err
printf 'exit=%s\n' "$?"
wc -c <result.out
cat diagnostic.err
```

第一次少了 Run ID。参数不成立，退出码是 2，错误种类是 `invalid_usage`。第二次提供了形式上可接受的 ID，但新目录没有对应报告，退出码是 1，种类是 `execution_failed`。两次标准输出都是零字节。错误记录标有 `schema: "fundlix-cli-error@1"`。其中的 `message` 给人读，不需要据此猜错误种类。某些 Node 版本还会打印自己的 SQLite 实验性告警，遇见它并不意味着第二种错误突然变成了参数错误。

同样是红灯，调用方的动作不同。第一种应该改命令；第二种应该核对工作目录、报告和原运行状态。这里的退出码由这几个 Fundlix 快捷命令定义，不能把 1、2 当成所有命令都遵守的国际标准。这个合同也没有包办整个 CLI：`--json` 要放末尾，适用的是文档列出的八个快捷命令。原有高级 `research` 与 `demo` 各有自己的行为。

![read 缺少 Run ID：退出码 2，标准输出为空，标准错误中的一条业务错误可与宿主告警共存。](../visuals/cli-json-errors-beyond-stderr/zh.svg)

## 为什么关掉告警不是答案

如果同一段脚本在一台机器上能跑，换个 Node 版本就报错，最诱人的修改往往是「把警告关了」。这样至少在你控制的机器上有效，却把两个问题揉成了一个：宿主程序是否可以发出诊断，业务调用方是否找得出它需要的那条记录。[Node 的进程告警文档](https://nodejs.org/api/process.html#event-warning)也把运行时告警作为独立机制。业务程序不能为进程里所有发声者承诺沉默。

换一种极端写法：丢掉所有不能解析的行，抓最后一行 JSON。这样脚本看起来更健壮，直到一次调用吐出两条互相矛盾的业务错误，或者某个依赖碰巧也写出一行 JSON。比较稳妥的调用方会先分开保存 stdout、stderr 和退出状态；失败时，从 stderr 的完整行里寻找符合指定 schema 和字段约定的记录，只接受唯一一条。如果没有或多于一条，报「CLI 协议无法识别」，别自己编出业务结论。下面是刻意最小化的消费逻辑；它接受另一组件发出的诊断，但不转发其中的原文：

```js
function readFailure(stderr, exitCode) {
  const expected = {1: 'execution_failed', 2: 'invalid_usage'}[exitCode];
  const records = [];
  for (const line of stderr.split(/\r?\n/)) {
    let value;
    try { value = JSON.parse(line); } catch { continue; }
    if (value?.schema === 'fundlix-cli-error@1') records.push(value);
  }
  if (!expected || records.length !== 1 ||
      records[0].kind !== expected || typeof records[0].message !== 'string') {
    throw new Error('Unrecognized CLI error protocol');
  }
  return records[0].kind;
}
```

维护 CLI 的人却该比消费者更挑剔。Fundlix 的[安装包回归检查](https://github.com/hpoenixf/fundlix/blob/v1.9.0/packages/cli/check-errors.mjs)只识别那条确知的 SQLite 告警及其可选来源提示，剩下的内容必须恰是一条协议记录。测试专门加一行额外诊断，再重复一次错误记录，这两种情况都必须被发现。**消费者要能接住环境变化，维护者则要发现自己的包何时开始多说了不该说的话。** 这两个目标不冲突。

## 不该泄露的，常出现在失败路径

报错时直接把异常对象转成字符串，路径、文件名、服务商返回的原文，都可能一路进到共享的作业记录里。换成 JSON 并不会自动把这些东西变安全。Fundlix 的做法是限制它自己发出的错误字段：协议版本、稳定的种类、面向用户的简短提示。[快捷命令实现](https://github.com/hpoenixf/fundlix/blob/v1.9.0/packages/cli/fundlix.mjs)在部分研究命令上还先收住下层输出，成功才转发；若执行失败，就只给约定的错误。这样调用方不会把半截正常结果先收进数据库，再发现进程其实失败了。

这种选择有代价。仅凭公共错误消息，维护者看不出服务商返回了哪段文本。好处是排障权限和消费接口可以分开：用户知道下一步应该查原任务，公共 CI 日志不必成为另一份原始请求档案。测试里模拟了服务返回 401，以核对失败协议和脱敏；那是受控例子，不是哪个线上账号刚刚认证失败的证据。[实现与取舍见 #605](https://github.com/hpoenixf/fundlix/pull/605)。

## 退出码不告诉你“对方收到没有”

把第二个例子的 `read` 换成可能跨网络的 `ask`，最危险的假设就出现了：进程退出非零，于是调度器立刻用新 ID 重新发一遍。程序只知道「这次没有交给我预期结果」，不知道外部服务是否已经收到请求。等待响应时断开，和请求压根没发出，在本地都可能呈现为失败。对于只读的示例报告，重复读取通常无妨；对于可能付费、写入或通知别人的操作，重复就有真实后果。

最小的改进甚至不涉及重写 CLI。下次给一个定时作业接命令时，先带上两种失败输入：一个参数填错，一个参数合法却读不到结果。在目标 Node 版本和真正装好的包上跑一遍，确认脚本不仅能区分两者，还保留了核查原任务的标识。**成功示例说明两段程序能说上话；失败示例才告诉你，它们能不能一起把事办完。**
