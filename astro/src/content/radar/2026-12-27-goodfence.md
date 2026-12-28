---
# Written by scripts/radar/sync.mjs from its source note: change the note, not this file.
title: "goodfence: a no that read as a missing program"
summary: "goodfence's stop hook found the problem and asked the agent to stay, but some words in the finding made Claude Code treat the hook as missing and let it go."
date: "2026-12-27"
day: "2026-12-27"
kind: "main"
category: "software-engineering"
tags: ["agents","code","tooling"]
repo: "st-n/goodfence"
verdict: "study"
figure: "2026-12-27-goodfence"
---

A bank clerk has a standing order to shred any slip marked void. It is a good order until a customer lives on a street with the word in its name. His complaint goes into the shredder, and the clerk has followed the rule exactly.

[goodfence](https://github.com/st-n/goodfence) found the same kind of fault in its own gate. It checks a proposed merge against the rules on the target branch, so one pull request cannot loosen a rule and break it at once. It also offers a stop hook, a small program that a coding agent runs before it ends its turn. When the check finds a problem, the hook asks the agent to fix it first. In release 0.18.0 the authors say that with some findings the agent stopped anyway.

## How a finding turned into silence

The old hook spoke in two ways at once. It ended with exit code 2, the number that tells Claude Code to hold the agent, and it wrote the findings as plain text on the error output.

According to the project, Claude Code also reads that text. If a hook exits with 2, says nothing on the normal output and the error text contains "no such file" or "can't open", it takes this to mean the hook program itself is missing. A missing program cannot hold anyone, so the agent is let go. Capital letters make no difference.

Now look at what a finding holds. It names files, names tests and quotes system errors. Any of those can carry one of the two phrases, and so can a name the agent wrote itself. The authors say every release with a stop hook answered this way, and they ran nine of them to confirm it. The plain check, the check before a push and the check in the build pipeline still reported the finding. Only the last chance to keep the agent at its desk was lost.

A second fault sat beside it. Started through PowerShell on Windows, the hook never held the agent at all, because PowerShell turns every failed program into exit code 1. The agent saw a broken hook and carried on.

## What the fix changes

The new hook answers with a record instead of a sentence. It writes a small block of JSON, a structured format with named fields, saying that the decision is block and giving the reason. It then exits with 0. The findings now sit inside a field, where Claude Code does not search them for signs of a missing program. The same change fixes the PowerShell case.

The price falls on anyone whose own script starts the hook. A script that only watches for exit code 2 now lets every block through. The new rule in the docs is strict. The agent may stop only if the exit code is 0 and the normal output is empty, and anything else counts as a refusal.

The project's own self-test also had a hole. It could pass a hook that did not block, and it now asks for more. A second limit stays open. Its health check can report that a hook is set up although nothing is being checked, for example when the agent's tool has not yet trusted the hook. The advice is to test it by hand. Skip a test in your own repository, let the agent finish, and see whether it is told to undo the skip.

The repository has 2 stars, so attention is no guide here. It is licensed under Apache 2.0. Nothing was installed or run, and the account of how Claude Code reads the error text is the project's own. A comment in its source says the same, but the behaviour was not reproduced.

## Where I stand

I never want a failure swallowed without a sound, and this one is the worst sort, a check that was right and still changed nothing. I also hold that code should read structured fields and not prose. Here the message was both the evidence and the signal, so the words in the evidence could flip the signal.

The question I would take to any hook is whether it has been seen to block on a real tree, with real file names, on the machine that runs it. A green self-test with a tidy example does not answer that. What I can't tell from the page is how many other hooks answer the old way, or whether the tool that hosts them will keep reading error text like this. The bank clerk's order looked fine on every slip anyone had tried it on.

Verdict: study.

## Also on the radar

- [pavangupta352/stalegreen](https://github.com/pavangupta352/stalegreen), records each test run and blocks a success claim that is out of date. Study.
- [jellive/false-green](https://github.com/jellive/false-green), stops an agent whose tests never ran the code that depends on its change. Study.
- [tsurutanmen/verifygate](https://github.com/tsurutanmen/verifygate), wants a check to fail before the work starts. Study.
- [Eriemon/LogicSAT](https://github.com/Eriemon/LogicSAT), shows the first cycle where two hardware designs differ. Study.
- [Infinity-AI-Institute/specbench](https://github.com/Infinity-AI-Institute/specbench), finds where a decoding speed-up turns into a slow-down. Study.
- [mizchi/excalictl](https://github.com/mizchi/excalictl), one diagram that a person and an agent can take turns editing. Watch.
