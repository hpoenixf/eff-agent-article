---
title: 'One way to hand off a model key, not one key for every environment'
description: 'Follow a failed release check through authentication, authorization, credential handoff and recovery. See what two gates and two clocks mean for a personal CLI, scheduled jobs and a growing team.'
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

## Whose hands does a key pass through?

The word *auth* hides three decisions. Signing in tells the workbench whose account is present. Authorizing a project determines whether that account may open a report. Delivering a business credential lets a particular process perform a particular operation with a provider. The decisions occur at different times. Single sign-on will not fix a worker that lacks model access. A carefully managed vault will not prevent a report from being shared with the wrong project. Standardizing all three does not mean making the same component responsible for all three.

Consider a researcher comparing two public fund disclosures, using only what was available at the previous year-end. The interface checks her right to start the job. A scheduler hands the job to an answering process. The data tool must have permission to obtain the relevant observations, the answering process must be allowed to send the selected material to its model, and a colleague opening the finished report needs the right to read that report. The requester, the executable, the model provider and the eventual reader cannot stand in for one another. Paying for inference does not give the provider permission to receive every source document.

Describe a permission as a sentence that can be false: *the candidate's answering process may use test inference, but may not retrieve the production mail credential*. “The test environment has access” isn't precise enough. Reading an entry, replacing it, calling inference, evaluating an answer and sending the answer are different acts. Preparing a draft and delivering it to an external address have different consequences. Authorization to read licensed data is not authorization to forward it to a second model.

![Example roles, not shared permissions。Development: Test model only No production key；Production: Read its own secrets Does not issue them；Evaluation: Use a scoped grader No production access；Operator: Grant and rotate Do not run research](../../visuals/fundlix-credential-lifecycle-panorama/auth-roles.en.svg)

[View full figure 2](../../visuals/fundlix-credential-lifecycle-panorama/auth-roles.en.svg)

Independent workload identities need not mean buying a separate provider account for each process. A test CLI and a test verifier might authenticate independently to the store and receive the same test-purpose provider credential. You can stop either one from fetching it again. You cannot prevent only one of them from using an existing copy of the same static key at the provider. To make that promise you need separately issued credentials, suitably scoped short-lived sessions, or an intermediary that makes requests on the workload's behalf. Pick the design according to what you actually need to revoke. Turning off an employee's access badge stops the next visit to the key cupboard. It doesn't change the lock opened by a key the employee already copied.

## Make the environment an input, not a guess

Before looking at the final error, state who is doing what, for which purpose, in which environment, against which service. A scheduled process might inherit settings intended for a mail job. A developer might verify their default project while the scheduler uses another. A correct provider key presented to the wrong service is still a failed handoff. Each part can look reasonable in isolation.

“Production” is not a machine's nickname. One host can run both a candidate and a production job; moving an executable to the cloud does not give it production authority. Bind the environment and allowed purpose when registering the task. Propagate them explicitly. If one is absent, identify it rather than cycling through all available credentials. This fails sooner, but only for the workload whose configuration is incomplete. It is particularly important when several candidate versions or an old scheduler temporarily coexist.

Configuration should name a purpose, not contain the secret itself. A personal machine may resolve that purpose through its system store; a service might use a launcher authorized by its platform; a public demonstration can resolve it to an explicitly offline example. Swapping the resolver must not grant new operations. Nor is a reference itself an entitlement: a string found in a downloaded document must not be able to choose an arbitrary provider, destination and credential. Let trusted configuration determine valid combinations. Project data and prompts can request work within them, not redefine them.

This is an argument for a small public interface. An outsider who wants one real research answer should not have to replicate the maintainers' organization. Publish the explicit credential input and document what happens without it. A team that needs centralized governance can install a separate resolver. Both should use the same supported package; neither should depend on an undocumented directory on somebody's laptop.

## One evening, three jobs, three sets of permissions

Take a hypothetical release, not a record of a real deployment. You inspect the candidate in your personal CLI. A scheduled verifier runs the same candidate later under its own identity. Meanwhile, a production job keeps generating reports for users. All three might call the same model. That does not tell us which credential they should receive. The first two run in test, while the report job runs in production. Within test, both may receive the same purpose-specific test key under independently revocable retrieval identities. Split upstream keys too if revocation must be independent at the issuer. Production never shares the test key.

That does not mean creating an identity for every script. Two commands in the same process can share a configuration if they have the same purpose, permissions, owner, and revocation schedule. Splitting starts to pay when a command runs on another machine, ownership changes, or one job must be stoppable without disturbing the other. Count independent failure and revocation boundaries, not scripts.

Resolve the task's environment and purpose first, then authenticate the actor. A person at a terminal can rely on the operating system's existing login and secret store. A centralized setup can use the organization's identity provider instead. An unattended service needs a machine identity of its own, not the operator's live session. With OpenBao, authentication results in a vault token governed by policy. That is not a model API key. Policy grants specific operations; permission for a service to read one entry and permission for an operator to replace it need not go together. A test identity should not read production credentials, and failing one read should not give it access somewhere else. [OpenBao policies](https://openbao.org/docs/concepts/policies/) · [Tokens](https://openbao.org/docs/concepts/tokens/)

## Separate custody from handoff

Back to the scheduled check. The launcher resolves the configured test purpose, retrieves one scoped key, and starts the program that actually calls the model. The application knows its configured provider and receives the business credential for that call. It need not know how the launcher logged into the vault or be able to make another vault request. Preloading the database, email, and model credentials and letting the application choose would give the last process in the chain authority it did not need.

Standard input is useful for this short handoff. You don't have to put the value in command arguments or create a plaintext config file between launcher and application. But standard input is not a secret store. It can't help if the launcher prints the value, debug logging records the authorization header, or the receiving application is untrusted. A vault doesn't solve those problems either. Fetching all secrets centrally and injecting them into every child process just moves the point of overexposure.

[Fundlix v1.4.3](https://github.com/hpoenixf/fundlix/releases/tag/v1.4.3) shows the narrow part that shipped. Its Research CLI can read one explicitly supplied credential from standard input. The optional OpenBao launcher uses verified HTTPS and does not pass the vault token to the Research CLI; existing credential defaults remain unchanged. The release does not establish a production migration, require a vault for self-hosting, or demonstrate the access and recovery policies in this hypothetical example.

## Do you need a proxy between the two doors?

In a direct handoff the launcher retrieves the business credential and delivers it only to the application about to use it. The application calls the provider. This is simple to operate and often fits existing clients. It also means that, temporarily, the client holds a usable key. A vault cannot undo damage from a client that dumps its inputs. Trust that receiver deliberately, limit residual copies and document when the process ends.

In a mediated design, the application presents its workload identity to a proxy authorized to make the upstream call. The proxy keeps the provider credential and can check the requested purpose per operation. That shrinks what the client holds, but creates a new point of failure and a new processor of prompts and answers. Who can see those inputs? What happens to an open response when the proxy restarts? Can client and proxy both retry a non-idempotent action? “More centralized” is not an answer. A provider-issued short-lived, scoped credential may avoid both a long-lived client secret and a proxy that has to understand the entire API.

![Passing the first does not pass the second。① Before launch: Identify the workload；② At retrieval: Fetch only the allowed credential；③ At the provider: Provider checks its own credential](../../visuals/fundlix-credential-lifecycle-panorama/auth-two-gates.en.svg)

[View full figure 3](../../visuals/fundlix-credential-lifecycle-panorama/auth-two-gates.en.svg)

An offline grader needs none of these credentials. A client outside the operator's administrative control, by contrast, may be a poor place for a long-lived provider key. Neither design is a Fundlix requirement across all installations. Choose a boundary a test can observe: replace the worker with a synthetic receiver that reports only the kinds of inputs it saw. A model task should see the inference credential, not mail, data administration or a token for the store. Deliberately mislabel a purpose; it should fail rather than try a more powerful alternative. Use synthetic markers, not a real environment dump followed by redaction.

## Where does the first identity come from?

“Fetch the key from the vault” leaves out how the vault recognizes the caller. Distributing one permanent administrative token to every program merely moves the unmanaged secret up a level. People can use an existing organizational login. A service can use an identity supplied at deployment or its own limited credential. An environment without a trustworthy initial identity is unconfigured. A shared convention standardizes enrollment, renewal and retirement; it doesn't abolish the need to enroll.

Connectivity is not independence. Being able to log in through a browser doesn't establish that an unattended process can authenticate. Routing through a developer's computer while it is awake doesn't establish renewal when it is off. Test from the actual executing identity: after restart and without borrowing a human session, can it fetch an authorized synthetic value and refuse a forbidden one? An independent client doesn't need to host an entire vault. It needs its own appropriate identity, a route to the approved service, and verification that the service is the intended one.

Think about offboarding while enrolling a machine. Can the retired machine obtain new material? Can it still have a previously issued copy? Can the remaining jobs keep working? The first is a store-policy question, the second an issuer-and-cache question, the third a test of failure isolation. Unknown answers call for investigation of that boundary, not for issuing a stronger emergency credential. Routine workers do not need the operator's authority or recovery materials.

## A seven-day cache makes promises in both directions

Suppose a workstation runs intermittent research for a week. Caching a credential after one retrieval can let it operate through a short outage without authenticating for every query. The same policy also specifies how long a central change may take to reach it: if the issuer still accepts the old static key, the machine might use it until it refreshes. A seven-day local lifetime neither creates a seven-day upstream credential nor guarantees seven days of upstream access. This is a design example, not a claim that every Fundlix client ships a persistent seven-day cache.

![A warm cache cannot keep a revoked key valid。Local cache: Sets the next refresh time Cannot change provider access；Provider revocation: Controls the next request Does not wait for refresh](../../visuals/fundlix-credential-lifecycle-panorama/auth-two-clocks.en.svg)

[View full figure 4](../../visuals/fundlix-credential-lifecycle-panorama/auth-two-clocks.en.svg)

Fetch on Monday, lose the route to the store on Tuesday. A valid local copy may still be available for an authorized task. If the provider revoked the key on Tuesday, the local read can succeed and the actual model call fail. Conversely, when the following Monday's local deadline arrives, the provider might still accept the old key; the client must nonetheless respect its own expiry. One clock constrains our retrieval policy. The other belongs to the issuer. Combining them creates misleading incident reports.

Model four states: absent, valid, expired and explicitly rejected. Retrieve material when absent; use a valid local copy without making the central service an unnecessary dependency; reacquire after expiry; invalidate the relevant copy after an authenticated rejection attributable to that business credential. A temporary network failure does not by itself invalidate a valid cache. A rejection at the store's login endpoint is not a rejection of the business key by its issuer. One service's error must not clear every workload's cache.

Concurrency matters. Five jobs that simultaneously discover expiry should be able to share a refresh for the *same identity, environment and purpose*. A newer generation must not be overwritten by an older response. Never coalesce refreshes across those access boundaries. Finishing a refresh also doesn't authorize repeating a mail or publication request whose outcome is unknown. Credential refresh and retrying a side effect are separate decisions.

Persistent storage must protect the material for the intended workload identity, including after a process restart. If suitable protection is unavailable, process-local use is an honest limitation; a convenient plaintext file is not an equivalent fallback. A cache is disposable and rebuildable. A backup is retained for recovery and has a different owner, retention policy and restore procedure. Collecting every workstation cache in a central archive would defeat the short lifetimes those caches were supposed to have.

Test the contract with a controllable clock and two synthetic values. Confirm first retrieval, cache hit with the central network denied, reuse after process restart, reacquisition after expiry and invalidation after simulated issuer rejection. Then make the store unavailable and distinguish a still-authorized local read from an expired credential that requires refresh. No paid model call is needed to test this state machine; conversely the test does not establish an entitlement to any actual provider.

## When a job fails, find the handoff that did not happen

For the scheduled check, failure before retrieving the key could mean the machine identity expired, policy denied the read, or the vault was unreachable. Those failures need different fixes; none justifies trying a production key. If the application received a key and the model provider specifically rejected its authentication, check the selected configuration and the issuer's key status. A network timeout is different: it may be unclear whether the provider got the request. Keep that outcome unknown and follow the task's retry rules rather than switching keys and firing the request again.

The useful diagnostics are the job, its environment, the kind of credential source, and the stage that failed: authentication, retrieval, or provider call. A non-secret revision identifier can help match an incident to a rotation. A dump of the environment, request headers or secret value is not needed. And a successful query in your terminal verifies only your terminal's path. It is not an acceptance test for the scheduled service.

## Name the failure a responder can act on

Four support tickets can all say “key unavailable.” In one, the worker failed to authenticate to the store: inspect its identity or route. In another, the store delivered an appropriate key and the model provider rejected its authentication: confirm destination, purpose and generation. In a third, the provider knows the caller but denies a particular resource: logging in again won't expand the entitlement. In the fourth, a healthy provider throttles requests: refreshing credentials increases load without adding capacity.

![Do not treat every failure as expiration。Fetch denied: Check identity or policy scope；Provider 401: Check stale or wrong binding；Provider 403: Check access to this action；Provider 429: Respect limits; bound retries；Network unavailable: Locate the broken connection](../../visuals/fundlix-credential-lifecycle-panorama/auth-failures.en.svg)

[View full figure 5](../../visuals/fundlix-credential-lifecycle-panorama/auth-failures.en.svg)

Do not classify by a bare number. Establish which component produced the error, then consult that component's documented error meaning. No response from the provider is not evidence it rejected the key. A timed-out “generate and send” job may already have sent mail; recording an unknown outcome helps prevent duplicates. A useful ticket is short: candidate verifier, test purpose, retrieval succeeded, business authentication rejected, no fallback used, final result unconfirmed. A non-secret run identifier, stage and generation are more shareable and often more useful than raw headers, prompts or a complete environment.

A terminal can certify its own route only. To verify a scheduler, start from the scheduler's actual configuration without depending on a personal login. To verify mail, separate generation from delivery. A report that exists but wasn't delivered is not a failed inference call. Error messages ought to tell users which path worked and what remains unresolved.

## Planned rotation and emergency revocation are different jobs

Suppose Wednesday is the scheduled verifier's rotation day. Prepare a new test key with the same purpose and scope. Use the original scheduled entry point to run a small check with a clear success condition, and confirm the verifier selected the new credential. Once the responsible workloads have switched, revoke the old key at the provider. A short overlap suits a planned cutover. If the old key is suspected to have leaked, containment or revocation comes first, even if that means pausing a job.

There are two doors to shut. Removing an OpenBao identity's access or revoking its token can stop new retrieval. If a static model key was already delivered, and it does not expire with a vault-managed lease, that copy can remain usable. Close the provider's door as well and stop clients from reusing cached copies. Updating a vault entry does not mean every consumer has reloaded it. A persistent cache buys time offline but can lengthen the window in which a client uses an old key. If there is no protected local store, or the cache cannot meet the business's revocation deadline, leave it out. [OpenBao lease, renewal and revocation](https://openbao.org/docs/concepts/lease/)

## Who should be allowed to see what?

Do not hand the model an entire execution environment and ask it to decide what to hide. The inference client's provider credential is used for the request, not placed in the prompt. A data connector's authorization is applied by the connector, not returned as a field the model can recite. The host determines who may open the resulting report. A model's ability to remember a safety instruction is not an access control.

Imagine a licensed source the researcher may inspect at their seat. The answer needs an allowed aggregate; an evaluator only needs to know whether the answer correctly describes a missing observation. Sending the licensed raw table, draft report and upstream credentials to the evaluator creates a new disclosure route. Check permission for that processing, deliver the minimum authorized evidence and, where external processing is not allowed, recompute or review within the authorized setting. “May read” and “may send to this other processor” are distinct decisions.

Public documentation benefits from the same boundary. Readers need to know what a supported launcher can pass, where a forbidden purpose is rejected and which party issued an error. They do not need operational account names, network topology, credentials or recovery details. A public contract, restricted execution evidence and material that must never be shared have different audiences.

## Turn rotation into a drill with observable outcomes

Choose a non-production use. State three outcomes first: the original job succeeds using the new generation; unrelated jobs are unaffected; the old generation no longer works after the agreed issuer cutoff. A healthy response from *some* terminal could mask fallback to production or to another provider. Generation is deliberately a non-secret identifier here, not a fingerprint that exposes sensitive material.

Keep authority constant while preparing the new credential. Rotating and expanding scope in one change makes results difficult to interpret. Exercise the original path with an explicit success condition, switch the other affected workloads and revoke at the issuer. Observe both old-path rejection and new-path success. A weekly scheduler cannot be declared migrated merely because there were no alerts on rotation day. Use the same scheduler configuration for an authorized no-delivery exercise, or wait for its next actual run.

Emergency revocation has different priorities. If exposure is suspected, limit further use before optimizing for uninterrupted handoff. Some work may stop. A useful plan says which jobs are affected and what counts as recovery, rather than promising no interruption under any circumstances. Denying new retrieval also does not cancel requests already in flight.

Run the inverse drill: start with an empty replacement machine. Enroll a new identity, restore access to the original authorized purpose and run a synthetic job. Retire the old identity and decide whether its possible upstream copies require issuer revocation. Document who made the decisions and how to reproduce the check. Do not put the recovery secret in the recovery instructions.

## When a vault is not worth adding

For one person, one machine and one CLI, the system secret store and an explicit handoff are often enough. If the team already has managed credential injection that supports separate grants, rotation records and independent revocation, standardization alone is not a reason to add OpenBao. Central custody starts to solve a real problem when multiple runners copy credentials, rotations cannot find all holders, or releases depend on one person's machine. The tradeoff is concrete: the team now has to decide who stops when the vault is down, who can continue, and who maintains the identities used to reach it.

Acceptance can be simpler than the architecture diagram. With synthetic secrets, demonstrate that the test identity can read its own entry, cannot read production, and cannot start against the wrong environment. Then exercise the actual scheduled entry point for the test job with the new key, confirm the issuer rejects the old one, and check that the logs expose the failure stage without exposing the secret. The first group establishes policy and handoff behavior; the second exercises the live call path. Neither proves that every production service has migrated. Isolation also needs the negative test: a test failure must not turn into a production fallback.

What was worth fixing on that first evening was not merely the 401. Nobody could say what the scheduled verifier had been allowed to use, or what else would stop if that access went away. If you can rotate just that path next time, and verify recovery from the same runner, the common handoff has earned its keep.

## From a personal CLI to a team: take the intermediate step

First, make a personal installation useful. A stranger should be able to distinguish a no-network example from a real call using their own credential, remove their configuration, and understand a rejection. Putting a full vault ahead of that first experience makes the package harder to adopt without solving a real problem. Fundlix's narrow public input is useful precisely because it does not dictate how every user must keep keys.

Next, give the CLI, scheduler and workbench a shared vocabulary of environment, purpose and failure stage, with independently identifiable executors. Verify that a maintainer can rotate a same-purpose configuration without editing source, and that disabling one retriever does not create a cross-environment fallback. Include an expected denial in acceptance. This milestone concerns operational behavior, not which vendor's logo appears in the diagram.

Then bring data, evaluation and scheduled delivery under the same language. Distinguish licensed input from model authorization, deterministic grading from external judging, and report generation from sending. Updating an application package should not require re-entering a mail credential. The operator should know which workers restart and which purpose-bound credential they will receive. New adapters are less interesting than showing the old permissions still work, and the operations that ought to fail still fail.

![Roadmap, not an implementation claim。① One process: Run one call with your own key；② Multiple workloads: Separate prod, test and grading；③ Recoverable operations: Rehearse rotation and recovery](../../visuals/fundlix-credential-lifecycle-panorama/auth-roadmap.en.svg)

[View full figure 6](../../visuals/fundlix-credential-lifecycle-panorama/auth-roadmap.en.svg)

The longer-term ambition is to explain a grant from beginning to end: requested by whom, approved by whom, delivered to which executor, for what use, withdrawn when, and with which dependent checks still pending. Small teams may need only a versioned list of purposes and a repeatable drill. Larger organizations may connect institutional approval and issuer-side controls. Neither is evidence that all those capabilities ship in the public package today. A good outcome is ordinary: swapping one data entitlement doesn't force inference, mail and grading to reauthenticate, and research doesn't begin with “send me your key.”

Further reading: the [Fundlix application integration roadmap](https://github.com/hpoenixf/fundlix/blob/v1.4.3/docs/plan/application-integration-roadmap.md). The roadmap covers planned integrations; it does not certify that the illustrative deployment in this article is live.

## Leave a handover sheet a new maintainer can actually use

Without opening a secret-bearing configuration, ask a new colleague how to pause candidate model testing for a day. Which identity stops? Which consumers may already have a copy? Where can the last successful retrieval be confirmed? If the answer requires reading several projects' environment variables, green lights on a dashboard have not made the system governable.

| Record | Non-secret teaching example | The decision it supports |
| --- | --- | --- |
| Purpose and input class | Candidate answers on public fixtures | Can offline rehearsal substitute? Is private input appropriate? |
| Executor and environment | Scheduled verifier; test only | Did we test a different terminal? |
| Allowed and prohibited acts | Infer; no mail or configuration changes | Which negative cases belong in acceptance? |
| Handoff | At startup; no vault management authority in the worker | Is the resolver or the application responsible? |
| Rotation and verification | Exercise new generation in scheduler; check old at issuer | Has the workload switched, or only the store? |

“The caller is production” does not identify the workbench, generator or mailer. “Uses external data” says nothing about a public summary versus licensed raw material. “Recently verified” doesn't identify the path used. Record business roles and actions rather than opaque secret names. Each proposed new workload should be able to fill in a row before gaining capabilities or adding operational burden.

Read the [v1.4.3 release record](https://github.com/hpoenixf/fundlix/releases/tag/v1.4.3) for the narrow CLI handoff and the [v1.5.0 release](https://github.com/hpoenixf/fundlix/releases/tag/v1.5.0) for the later product scope. Write down what a worker should receive and what it should not. Now disable test-purpose retrieval and ask a colleague whether scheduled production should be affected. An answer grounded in that sheet and the issuer boundary beats another successful run on someone's own machine.
