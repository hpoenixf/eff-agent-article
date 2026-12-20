---
title: "Did you test the package your users actually download?"
description: "Fundlix 1.9.0 ships a Linux archive and a standalone npm CLI. Following both explains what a tag, a digest, a staged answer and a clean install can each tell you."
date: 2026-12-20
readingBrief:
  takeaways:
    - "Promote the archive that passed staging. If another build is necessary, compare its output before transferring a test conclusion to it."
    - "A server archive and an npm CLI can legitimately have different commands at the same version. Test each package against its own purpose."
    - "A digest connects bytes; a staged answer connects behavior to a particular run. Neither establishes that a hosted service has rolled out."
  appliesTo:
    - "Teams taking a tested candidate through a public download or package registry."
  notFor:
    - "Estimating a model's general financial accuracy or checking whether a particular hosted instance has upgraded."
---

# Did you test the package your users actually download?

A staging build passes. The release job checks out the same tag and builds again. Both jobs are green. Then someone installs the release and reports a missing command. The maintainer now has two packages: the one staging ran and the one the user installed. What makes a test of the former a good answer to a question about the latter?

Fundlix 1.9.0 offers a useful example without needing to invent a packaging mishap. It ships both a Linux server archive and a standalone npm command-line tool. The PostgreSQL workspace inventory for checking an upgrade is deliberately **not** in the npm tool. In this case, not finding a command can be evidence that you installed the package correctly. The [versioned notes](https://github.com/hpoenixf/fundlix/blob/v1.9.0/docs/handoffs/v1.9.0-release-preflight.md) say which distribution contains it.

Two questions come before debugging the installation: **Is this the right kind of package? Is it the copy that was tested?**

## A source revision is a recipe, not the dish

A commit identifies the source. It does not, by itself, say which files a packager selected, which executable the installer exposes or what bytes went into the archive a user downloaded. Two distribution targets built from identical source can differ intentionally. The reverse also happens: a release commit adds documentation or publication metadata while shipping an unchanged program. A commit comparison alone would miss the first distinction and make too much of the second.

The [1.9.0 publication request](https://github.com/hpoenixf/fundlix/pull/626) is an example of the latter. Its changes were confined to the publication request and bilingual release lists. The request named the already tested candidate, identified a particular Linux workflow artifact and recorded the expected digest of the install archive. The artifact ID tells the publisher where to look. The digest specifies what it should find there. There was no need to rebuild the program from the newly updated branch.

This is not an objection to independent builds. Making two builds and comparing them is useful precisely because two jobs can go green while producing different files. For the standalone CLI, the release request records a match against an independent build. It does not offer the Linux archive's digest as evidence about the npm package.

Checking which version is actually serving a URL is a separate task; see [fixed preview and production deployments](./agent-app-fixed-preview-release).

![The CI ZIP carries the Linux archive and checksum file. The standalone npm CLI has its own check.](../../visuals/test-the-artifact-you-ship/en.svg)

## An artifact ZIP is not the install archive inside it

The workflow system transports a ZIP; Linux users download a file named `fundlix-linux-x64.tar.gz`. Those are different sequences of bytes. [GitHub's artifact guide](https://docs.github.com/en/actions/tutorials/store-and-share-data) explains how workflow jobs exchange files and validate a download. That transport check answers a narrower question than “is this the file staging approved?”

The [Fundlix publisher](https://github.com/hpoenixf/fundlix/blob/v1.9.0/.github/workflows/release.yml) checks the downloaded ZIP's length and digest, then checks the inner install archive against the approved digest and its `SHA256SUMS` entry. An intact ZIP containing the wrong build would not satisfy the second check. The eventual user does not need access to the workflow artifact or its internal identifier.

On Linux, you can check the public bytes without installing or starting the service. In an empty directory:

```sh
base=https://github.com/hpoenixf/fundlix/releases/download/v1.9.0
curl -fLO "$base/fundlix-linux-x64.tar.gz" &&
curl -fLO "$base/SHA256SUMS" &&
sha256sum -c SHA256SUMS
```

Expect `fundlix-linux-x64.tar.gz: OK`. To connect this observation to the release decision, compare the digest with `deploymentAsset.sha256` in the [tagged publication request](https://github.com/hpoenixf/fundlix/blob/v1.9.0/.github/release.json). A match establishes agreement between the files; it neither executes the program nor independently authenticates the source of two downloads obtained from the same publisher.

## Where the ten real answers fit

The [release record](https://github.com/hpoenixf/fundlix/releases/tag/v1.9.0) reports ten questions sent in staging, ten original answers read back from their corresponding runs and ten passes under the frozen public Eval rules. Three cases were fixed, three were drawn with a seed and four addressed changes in the release. This is an observation about those checks on the candidate, not an estimate of the model's accuracy on finance questions. It also says nothing about whether an operator has upgraded a particular hosted instance.

The same release includes an [optional local rehearsal](https://github.com/hpoenixf/fundlix/pull/558) for exercising frozen cases with synthetic answers. It can reveal a mismatched case or rubric before anyone spends a model call. Running it twice does not produce two real answers. It is not an additional release gate. The companion [Eval discussion](https://hpoenixf.com/eff-agent-article/en/articles/fundlix-eval-release-evidence-panorama) explains why a result must come back from its original run. The packaging question here is different: how do you keep that observation attached to the software on which it was made?

## Give the last check to someone without a checkout

The offline demo already worked before the 1.9.0 help change. What a new user lacked was a route to find it. [The reproduction](https://github.com/hpoenixf/fundlix/pull/620) examined the help in an installed package. After the change, the check followed the route from top-level help to the available cases to the generated reports. A search for the right string in the source would only have proved that a maintainer could find it.

With a supported version of Node.js, try the npm distribution in an empty directory. Fetching the package the first time requires a network connection; the example itself needs neither a key nor a model:

```sh
npx --yes @fundlix/cli@1.9.0 --help
npx --yes @fundlix/cli@1.9.0 demo --list
npx --yes @fundlix/cli@1.9.0 demo --case document-compare
```

Does the first command tell you how to discover the second? Does the list actually contain the advertised case? Does running it leave a readable report? The documents here are synthetic, not the output of a live investment research session. If you want the workspace upgrade inventory instead, start with the server archive rather than reinstalling this same CLI.

Before adding another test to a release pipeline, try one question: *can the conclusion of this test follow the thing a user actually receives?* Name the distribution, identify the bytes, and check one ordinary action against the public instructions. That often saves more time than a faster build would: it gives you an answer better than “it worked here.”
