---
title: "Migrating Agent Sign-In Without Losing Research Identity or Permissions"
description: "Use a personal research app migration to separate OIDC identity, existing business accounts, application authorization and session renewal."
readingBrief:
  takeaways:
    - "A sign-in migration should not reassign historical research identities."
    - "Email is not a stable external identifier; verify mappings explicitly."
    - "Concurrent refresh and permission revocation are independent acceptance paths."
  appliesTo:
    - "Developers considering third-party login or shared identity for personal research tools."
  notFor:
    - "Full identity-platform deployment or a verified organizational SSO rollout."
---

# Migrating Agent Sign-In Without Losing Research Identity or Permissions

> **Fundlix v2.2.2 public module · Account Site:** Account Site is the authentication and workspace composition boundary: do not listen without prepared workspaces, and old sessions cannot replay after logout. Separate account projects and the PostgreSQL component do not imply automatic migration or Worker startup. Identity-provider migration below is a design discussion. [Fixed source](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/src/account/postgres-workspace.mts) · [Related test](https://github.com/hpoenixf/fundlix/blob/3db704a74bb53e78c37a81c3f034fb5c7f88b7d4/test/account-site.test.mjs). These are source and test references, not a new run or production acceptance claim.


Suppose I maintain a personal research site and a separate report reader. They originally had independent sign-in systems, but I now want a common identity provider. Changing the login page to OIDC is easy to demonstrate. If old reports already belong to a business ID, however, successful login does not prove the user can still open them.

This is a synthetic migration scenario. Existing Fundlix account isolation is not the same as the proposed third-party sign-in.

## Preserve existing business identities

Suppose the research application identifies an account as user-demo-42, referenced by all of its historical reports. Bind a verified external identity to that ID rather than automatically creating another report owner.

| Object | Meaning |
| --- | --- |
| Issuer and subject | Identity provider and stable subject |
| applicationUserId | Durable application business identity |
| Membership | Permission and role within this application |
| Resource permission | Whether the current user may access this report |

[OIDC Core 5.7](https://openid.net/specs/openid-connect-core-1_0.html#ClaimStability) defines the issuer/subject combination as the stable identifier. Email and other claims lack the same guarantees. Pairwise subjects can also differ across clients; do not assume cross-application equality. Verify and explicitly bind old accounts. A mutable email is an aid to verification, not a reason to merge two accounts automatically.

## Authentication starts access; application authorization continues it

Use a mature library for authorization codes, PKCE, state, nonce, signatures, issuer, audience and expiry. Accept only configured identity providers and callback addresses. Resolve the trusted session to the business identity, then check membership and resource ownership for pages, APIs and downloads. On logout or membership revocation, apply existing authorization contracts to background sending and research; closing a browser session is not equivalent to revoking every background job.

## Avoid racing refresh tokens across tabs

With rotating refresh tokens, two requests entering a renewal window may attempt to refresh the same old token. Coordinate per session and reread the version after acquiring the lock; reuse a previously committed replacement if another request refreshed it. Store the new token safely before fetching application roles. A successful remote refresh followed by failed local storage needs explicit recovery or reauthentication, not unlimited reuse of the old token. See [OAuth 2.0 Security BCP](https://www.rfc-editor.org/rfc/rfc9700.html#section-4.14).

Multiple instances require shared coordination. If continuous sessions are unnecessary, reauthentication when a short session expires may be simpler; do not build a new identity center just for a demo.

<span id="account-recovery-for-a-personal-agent-more-than-sending-a-reset-email"></span>
<span id="separate-recovery-entry-from-sending"></span>
<span id="reuse-mature-token-and-password-handling"></span>
<span id="acceptance-paths"></span>

## The same identity needs a recoverable login

Recovery is the other side of identity migration. A password reset should not create a new business ID or let an administrator rewrite ownership. Give registered and unregistered addresses the same visible response and suitably bounded timing. Rate-limit both recovery requests and password submissions, with shared limits across instances. Send only to the verified address from the account store, and build reset links from a trusted server origin and fixed path, never an arbitrary Host or user URL.

Use a mature authentication library for expiring, single-use reset tokens and protect full links in logs and queues. [Better Auth's password-reset interface](https://better-auth.com/docs/authentication/email-password) is a design reference; test token consumption, password update and session revocation using the actual adapter rather than equating a `revokeSessionsOnPasswordReset` flag with universal safety. Delivery, recipient access, token consumption, old-password rejection and revocation of two existing sessions are different checks. Expired/reused tokens, account enumeration and staging links mistakenly aimed at production are useful negative cases.

Revoking a session is not automatically canceling already-authorized background jobs: new access and external actions still check their actual grants. This is a general design, not a claim that the public Account Site ships an external identity provider or full email-password recovery. The [fixed historical article](https://github.com/hpoenixf/fundlix-article/blob/7ac4023bde4d36699fce3e69a56af62f07d8e3d5/en/articles/agent-app-password-recovery.md) preserves earlier tests and configuration illustrations.

## Test more than the login screen

Choose two synthetic accounts and distinct reports. Verify that the old account can open its original report through the new entry and the other account cannot. Then exercise concurrent renewal, removal of the old entry, identity-provider failure and membership revocation, including download authorization. Preserve reviewed migration mappings and rollback conditions; never publish real mappings.

See the existing [account identity article](/en/articles/agent-account-identity-private-scope). Optional identity providers remain Planned in the [application roadmap](https://github.com/hpoenixf/open-etf-agent/blob/main/docs/plan/application-integration-roadmap.md). This essay focuses on migrating business identities, not reimplementing account isolation.
