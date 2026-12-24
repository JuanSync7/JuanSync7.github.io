---
# Written by scripts/radar/sync.mjs from its source note: change the note, not this file.
title: "Design System Audit: a count that is only allowed to fall"
summary: "Design System Audit reads an app's source as text, counts every hard-coded colour and size with its file and line, and fails CI when a count goes up again."
date: "2026-12-20"
day: "2026-12-20"
kind: "main"
category: "frontend-and-design"
tags: ["frontend","design","tooling"]
repo: "strongeron/design-system-audit"
verdict: "study"
figure: "2026-12-20-design-system-audit"
---

A design system lives or dies in small places. One raw colour in one component looks harmless, and so does the next. Then a coding agent writes a screen a day, and each one adds a few more, because the agent reads the page in front of it and not the rule behind it. [Design System Audit](https://github.com/strongeron/design-system-audit) is built for that slow drift. It counts the raw values, shows where each one sits, and then refuses to let the count grow back.

## Reading code as text

The audit reads a React, Astro, Svelte or Vue app as plain text. It does not run the project. It looks for hard-coded colours and sizes, such as a hex value or a spacing written as `p-[13px]`, for buttons and inputs with no hover or focus style, for components nothing uses and for pages the navigation never reaches. Every finding comes with a file and a line, so a reader can check it in seconds. The README says a run makes no network call by default, and that neither the audit nor its guard calls a model.

The README also reports what it found in 29 open-source apps. 28 had raw or palette colours outside their tokens, with a median of 105 places each, and 28 had raw sizes. Of the 11 apps with agent rule files, 6 named tokens or files that no longer exist. Those are the authors' own numbers from their own run, and nothing here was rerun. Its own precision table says plain colours and sizes were near right, and that unknown classes, undefined tokens and dead components were the weak kinds.

## A guard that works like a ratchet

Think of the strap on a cargo load. You pull it tight, the pawl clicks into a tooth, and the strap cannot slip back. It only goes one way until someone releases it on purpose. The count guard works the same. You run `ds-audit guard . --baseline write` once and commit the file. After that, `ds-audit guard .` in CI fails when a count goes up. It also fails when a count goes down, until the pull request that fixed things commits the lower number with `--baseline tighten`. So the gains are locked in and the baseline file is part of review.

That second failure is the clever part, because it makes the fix and the lock one step. The README is also plain about the limit. A guard holds counts per task, so a fix and a new finding in the same task cancel out. If you want to block every new raw value, it says to add a lint rule, and one of its generated pull requests proposes the rule for the linter you already run.

## What it asks of you

The package ships a skill and an MCP server, and it needs Node 22, bash, python3 and git. Its security notes say it installs no hooks and runs none of your code unless you allow it, and they list how to check each claim. That is still the author's description. Any skill or plugin needs a security review before use, this one included.

The repository is thirteen days old with 13 stars and one commit in a shallow clone. Its licence file names a company as copyright holder, but the repository sits under a personal account, so who maintains it is unconfirmed. Stars measure attention, and a young plugin with a young history says little about how it behaves on a large app.

## Where I stand

I want hard-coded values treated as a red flag, and I want behaviour kept in configuration. I also want checks that run as scripts and rules that guard what the agents write, with linters and checklists around them, since my view is that tools without that frame make chaos and not leverage. A count that can only fall is that idea applied to a design system.

What I can't tell from the page is how it fares on a site that already keeps its tokens in CSS variables, where the drift is smaller and a single count might hide it. Would its colour findings match the checks I already trust? Is a count per task fine enough, or would a fix and a new miss cancel out too often? A person who wants the answer would run it on a copy, add one raw colour, and see whether the guard fails with exit code 1 before reading anything else.

Verdict: study.

## Also on the radar

- [avito-tech/component-eval-kit](https://github.com/avito-tech/component-eval-kit), a toolkit for testing one component of an agent at a time, with reviewed cases and a plan that maps changed files to checks. Study.
- [hamdiwanis/arko](https://github.com/hamdiwanis/arko), a skill that draws SVG diagrams by script and checks crossings and overflow. Study.
- [SanskaarUndale21/kestrel-1-gpu](https://github.com/SanskaarUndale21/kestrel-1-gpu), a small GPU core taken from Verilog to layout with open tools. Study.
- [papapitufo/atlas](https://github.com/papapitufo/atlas), a Claude Code plugin that shows a codebase as boxes that open in place, and installs hooks. Watch.
- [PluralisResearch/lampas](https://github.com/PluralisResearch/lampas), a very large model served by a ring of rented GPUs over the internet. Watch.
- [Kalmantic/KalGateway](https://github.com/Kalmantic/KalGateway), a self-run gateway in Rust for model, MCP and agent traffic. Watch.
- [cocoindex-io/cocomem](https://github.com/cocoindex-io/cocomem), plain full-text search over an agent's own session logs. Watch.
