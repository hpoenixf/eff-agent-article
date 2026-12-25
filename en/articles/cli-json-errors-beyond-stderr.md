---
title: "The CLI wrote JSON. Why can't my automation read it?"
description: "Two cheap failures show how to separate an exit status, standard output and standard error. A Node.js warning explains why stderr need not be a JSON document."
date: 2026-12-20
readingBrief:
  takeaways:
    - "Check the exit status before deciding which stream to parse. Text that appears together in a terminal need not be a single JSON document."
    - "A program can define its own error records without owning every diagnostic the runtime writes. Consumers should select the expected schema; package tests can afford stricter checks."
    - "Failure to obtain a result is not evidence that an external request was never sent. Inspect the original run before retrying an operation with side effects."
  appliesTo:
    - "Calling a CLI from a scheduled job, a Node.js wrapper or a research assistant that must decide what to do next."
  notFor:
    - "Defining exit statuses for every CLI, or establishing whether a real model completed a particular request."
---

# The CLI wrote JSON. Why can't my automation read it?

> **Fundlix v2.2.2 public module · CLI:** The historical example CLI delegates to the ordinary Agent entry, separate from actual research submission. JSON is a caller contract, not a status guessed from the last stderr line; the retrieval exercise rereads original sources after exit. [Fixed source](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/cli.mjs) · [Related test](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/v04-cli.test.mjs). These are source and test references, not a new run or production acceptance claim.


A script asks for a report that does not exist. The process exits nonzero. The wrapper tries to decode the error and throws a JSON syntax exception of its own. Instead of “the report could not be read,” all the user sees is a parser error. A second failure has hidden the one they needed to know about.

In an interactive terminal, a reader can skip a Node.js warning and look at the line below it. A parser cannot do that unless its author defines what to look for. Fundlix introduced structured errors in 1.8.0; a small detail in its [1.9.0 package README](https://github.com/hpoenixf/fundlix/blob/v1.9.0/packages/cli/README.md) explains the distinction. Node can write warnings to standard error too. **A program emitting one JSON record is not the same as its entire stderr stream being one JSON document.**

## Start with two failures that cost nothing

In an empty directory, install the fixed version with `npm install --no-save @fundlix/cli@1.9.0`. Calling the installed executable keeps package-manager download messages out of the experiment. Neither example sends a model request:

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

The first command has no run ID. Expect exit 2 and the error kind `invalid_usage`. The second provides an acceptable ID, but there is no corresponding report in the new directory. Expect exit 1 and `execution_failed`. In both cases stdout has zero bytes. The application's record contains `schema: "fundlix-cli-error@1"`. Its `message` is for people; the wrapper should not infer the kind from English wording. A runtime may additionally print its own SQLite experimental warning. That does not turn the second error into invalid usage.

The difference determines the next action. In the first case, correct the arguments. In the second, check the directory, the saved report and the original run. These statuses belong to an explicit Fundlix interface, not to every program that exits with 1 or 2. Even within Fundlix, trailing `--json` opts eight documented shortcuts into the contract. The advanced `research` and `demo` commands have their own behavior.

![Missing run ID: exit code 2, empty stdout, and an application record on stderr that may share the stream with a runtime warning.](../../visuals/cli-json-errors-beyond-stderr/en.svg)

## Silencing the host is not a protocol

If a wrapper succeeds on your machine but fails on a different Node version, suppressing warnings is an appealing local fix. It confuses two separate questions, though: may the host write diagnostics, and can your caller locate the record it needs? [Node's process warning documentation](https://nodejs.org/api/process.html#event-warning) describes warnings independently of application-level output. A program can control its own error format without promising that everything in the process will stay silent.

The opposite shortcut is to discard unparseable lines and take the last JSON object. It works until a dependency writes JSON too, or the application emits two conflicting errors. A more useful wrapper captures stdout, stderr and the exit status separately. On failure it looks for exactly one complete record with the expected schema and validates its type against the exit status. Otherwise it reports a protocol error rather than inventing an application result. This small consumer treats unrelated diagnostics as out of scope without forwarding their contents:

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

A package maintainer has a different reason to watch stderr. Fundlix's [installed-package check](https://github.com/hpoenixf/fundlix/blob/v1.9.0/packages/cli/check-errors.mjs) recognizes one known SQLite warning, including an optional hint about tracing it. The remaining content must be exactly one application record. The check deliberately appends an unexpected diagnostic and then tests a duplicated error record: both must be noticed. Consumers need to tolerate their environment; maintainers need to notice when their package begins to print something new. There is no contradiction in using a different rule for each.

## Sensitive details tend to escape on the way out

Turning an exception into a string can put file paths, filenames and upstream responses straight into a shared job log. Wrapping the same string in JSON does nothing to make it safer. Fundlix limits what the shortcut emits: a protocol version, a stable kind and a short message for the operator. For some research commands, the [entry point](https://github.com/hpoenixf/fundlix/blob/v1.9.0/packages/cli/fundlix.mjs) buffers the underlying command's output until its status is known. On success it forwards the output; on failure it emits the agreed error instead. A caller need not ingest half of an apparent success and discover afterward that the process failed.

The trade-off is less diagnostic detail in the public error. An operator cannot tell from that message alone what text an upstream service returned. Separating debugging access from the plain consumer contract allows the public log to point to the original run without becoming a second archive of raw requests. The [implementation review](https://github.com/hpoenixf/fundlix/pull/605) used a simulated 401 to check the error behavior; it did not claim that a live account had failed authentication.

## A nonzero status does not tell you whether the other end received a request

Replace the read-only `read` in the second example with an `ask` that can reach a model. The wrapper sees failure and submits the question again under a fresh ID. What does it know? Only that the first invocation did not return the intended result. A lost reply and a request that never left the process can both look like a local failure. Re-reading a saved report is usually harmless. Resending a paid request, writing a record or notifying another person may not be.

You need not rewrite a CLI to improve its integration. When connecting one to a scheduled job, bring two bad inputs to the installation test: a malformed command and a valid request for an unavailable result. Run both on the target Node version, against the installed package, and make sure the caller can distinguish them while retaining a way to inspect the original task. A success example shows two programs can talk. The failure examples show whether they can work together.
