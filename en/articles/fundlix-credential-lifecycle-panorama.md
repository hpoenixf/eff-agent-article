---
title: 'One way to hand off a model key, not one key for every environment'
description: 'Follow a release check from login and scoped access to delivery, failure, rotation and revocation, without giving a personal CLI and scheduled services the same authority.'
date: 2026-12-19
readingBrief:
  takeaways:
    - 'A personal CLI and a scheduled service can use the same credential handoff, but test and production must use different model keys and never fall back to each other.'
    - 'Let the launcher fetch the credential and pass only what the application needs for this call; standard input is not a secret store.'
    - 'Add a vault when independent access and centralized revocation justify the service you will have to operate.'
    - 'Revoking vault access stops new retrieval; revoke an already delivered static key with the provider that issued it.'
  appliesTo:
    - 'Teams managing a personal research CLI alongside release automation or scheduled production jobs.'
  notFor:
    - 'Readers looking for a production topology, an OpenBao operator runbook, or evidence of financial compliance.'
---

# One way to hand off a model key, not one key for every environment

Suppose you cut a release candidate in the evening. The model answers from your terminal, but the scheduled release check gets a 401. Copy your terminal key into the scheduled job and it looks like a two-minute fix. The next day a production report job hits a similar problem, so the same key goes there too. Everything runs again. The next time you have to rotate that key, nobody can tell who still has a copy or what else will stop working when you revoke it.

How can a personal CLI and an unattended job both call the model without sharing a master key? Standardize the handoff, not the authority: authenticate the person or service, issue only what this task needs, and make that access independently revocable.

![Credential lifecycle: resolve the task environment, fetch under its own identity, pass only the model key, and revoke old keys at the issuer.](../../visuals/fundlix-credential-lifecycle-panorama/fundlix-credential-lifecycle-panorama-en.svg)

[View full diagram](../../visuals/fundlix-credential-lifecycle-panorama/fundlix-credential-lifecycle-panorama-en.svg)

## One evening, three jobs, three sets of permissions

Take a hypothetical release, not a record of a real deployment. You inspect the candidate in your personal CLI. A scheduled verifier runs the same candidate later under its own identity. Meanwhile, a production job keeps generating reports for users. All three might call the same model. That does not tell us which credential they should receive. The first two run in test, while the report job runs in production. Even within test, I would give the person and the unattended verifier separate restricted keys if they need to be offboarded independently. Production uses neither.

That does not mean creating an identity for every script. Two commands in the same process can share a configuration if they have the same purpose, permissions, owner, and revocation schedule. Splitting starts to pay when a command runs on another machine, ownership changes, or one job must be stoppable without disturbing the other. Count independent failure and revocation boundaries, not scripts.

Resolve the task's environment and purpose first, then authenticate the actor. A person at a terminal can rely on the operating system's existing login and secret store. A centralized setup can use the organization's identity provider instead. An unattended service needs a machine identity of its own, not the operator's live session. With OpenBao, authentication results in a vault token governed by policy. That is not a model API key. Policy grants specific operations; permission for a service to read one entry and permission for an operator to replace it need not go together. A test identity should not read production credentials, and failing one read should not give it access somewhere else. [OpenBao policies](https://openbao.org/docs/concepts/policies/) · [Tokens](https://openbao.org/docs/concepts/tokens/)

## Separate custody from handoff

Back to the scheduled check. The launcher resolves the configured test purpose, retrieves one scoped key, and starts the program that actually calls the model. The application knows its configured provider and receives the business credential for that call. It need not know how the launcher logged into the vault or be able to make another vault request. Preloading the database, email, and model credentials and letting the application choose would give the last process in the chain authority it did not need.

Standard input is useful for this short handoff. You don't have to put the value in command arguments or create a plaintext config file between launcher and application. But standard input is not a secret store. It can't help if the launcher prints the value, debug logging records the authorization header, or the receiving application is untrusted. A vault doesn't solve those problems either. Fetching all secrets centrally and injecting them into every child process just moves the point of overexposure.

[Fundlix v1.4.3](https://github.com/hpoenixf/fundlix/releases/tag/v1.4.3) shows the narrow part that shipped. Its Research CLI can read one explicitly supplied credential from standard input. The optional OpenBao launcher uses verified HTTPS and does not pass the vault token to the Research CLI; existing credential defaults remain unchanged. The release does not establish a production migration, require a vault for self-hosting, or demonstrate the access and recovery policies in this hypothetical example.

## When a job fails, find the handoff that did not happen

For the scheduled check, failure before retrieving the key could mean the machine identity expired, policy denied the read, or the vault was unreachable. Those failures need different fixes; none justifies trying a production key. If the application received a key and the model provider specifically rejected its authentication, check the selected configuration and the issuer's key status. A network timeout is different: it may be unclear whether the provider got the request. Keep that outcome unknown and follow the task's retry rules rather than switching keys and firing the request again.

The useful diagnostics are the job, its environment, the kind of credential source, and the stage that failed: authentication, retrieval, or provider call. A non-secret revision identifier can help match an incident to a rotation. A dump of the environment, request headers or secret value is not needed. And a successful query in your terminal verifies only your terminal's path. It is not an acceptance test for the scheduled service.

## Planned rotation and emergency revocation are different jobs

Suppose Wednesday is the scheduled verifier's rotation day. Prepare a new test key with the same purpose and scope. Use the original scheduled entry point to run a small check with a clear success condition, and confirm the verifier selected the new credential. Once the responsible workloads have switched, revoke the old key at the provider. A short overlap suits a planned cutover. If the old key is suspected to have leaked, containment or revocation comes first, even if that means pausing a job.

There are two doors to shut. Removing an OpenBao identity's access or revoking its token can stop new retrieval. If a static model key was already delivered, and it does not expire with a vault-managed lease, that copy can remain usable. Close the provider's door as well and stop clients from reusing cached copies. Updating a vault entry does not mean every consumer has reloaded it. A persistent cache buys time offline but can lengthen the window in which a client uses an old key. If there is no protected local store, or the cache cannot meet the business's revocation deadline, leave it out. [OpenBao lease, renewal and revocation](https://openbao.org/docs/concepts/lease/)

## When a vault is not worth adding

For one person, one machine and one CLI, the system secret store and an explicit handoff are often enough. If the team already has managed credential injection that supports separate grants, rotation records and independent revocation, standardization alone is not a reason to add OpenBao. Central custody starts to solve a real problem when multiple runners copy credentials, rotations cannot find all holders, or releases depend on one person's machine. The tradeoff is concrete: the team now has to decide who stops when the vault is down, who can continue, and who maintains the identities used to reach it.

Acceptance can be simpler than the architecture diagram. With synthetic secrets, demonstrate that the test identity can read its own entry, cannot read production, and cannot start against the wrong environment. Then exercise the actual scheduled entry point for the test job with the new key, confirm the issuer rejects the old one, and check that the logs expose the failure stage without exposing the secret. The first group establishes policy and handoff behavior; the second exercises the live call path. Neither proves that every production service has migrated. Isolation also needs the negative test: a test failure must not turn into a production fallback.

What was worth fixing on that first evening was not merely the 401. Nobody could say what the scheduled verifier had been allowed to use, or what else would stop if that access went away. If you can rotate just that path next time, and verify recovery from the same runner, the common handoff has earned its keep.

Further reading: the [Fundlix application integration roadmap](https://github.com/hpoenixf/fundlix/blob/v1.4.3/docs/plan/application-integration-roadmap.md). The roadmap covers planned integrations; it does not certify that the illustrative deployment in this article is live.
