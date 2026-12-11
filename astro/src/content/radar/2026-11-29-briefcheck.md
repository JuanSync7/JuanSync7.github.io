---
# Written by scripts/radar/sync.mjs from its source note: change the note, not this file.
title: "BriefCheck: catching an AI reviewer that cites a line that is not there"
summary: "BriefCheck checks every line an AI reviewer cites against the real diff, so a made-up line number fails before anyone reads the review."
date: "2026-11-29"
day: "2026-11-29"
kind: "main"
category: "software-engineering"
tags: ["agents","code","tooling"]
repo: "yulongwu-x/BriefCheck"
verdict: "study"
figure: "2026-11-29-briefcheck"
---

An AI code review that points at the wrong line is worse than one that points at none, because you trust the pointer and go looking in the wrong place.

## What it checks

[BriefCheck](https://github.com/yulongwu-x/BriefCheck) is a small Python tool that checks the file-and-line citations in an AI code review against the real diff, the record of what a change added and removed. A model reviewing a pull request writes something like "the bug is at auth.py line 99", but line 99 is not part of the change, or the line it means was deleted and now exists only in the old version. The review still reads well.

It is for anyone who lets an agent review code or explain its own changes. Here is one concrete case. A coding agent finishes a task and writes a summary that cites three lines it changed. Before the agent is allowed to stop, BriefCheck reads that summary, checks each citation against the working diff, and if one is wrong, sends the agent back with the exact line ranges it can see.

## How it works

At its core is a parser for the unified diff format, which marks each changed region, a hunk, with the line numbers it covers on the old side and the new side. BriefCheck finds every citation in a piece of Markdown, in the common shapes such as `path:12`, `path:12-20` or a GitHub-style link, and skips code blocks. It then asks three plain questions of each one. Does the file appear in the diff? Is the line inside a visible hunk? Is a deleted line being cited as if it were new? A bad answer to any of them is an error with a named cause and the ranges that would have been valid.

That one check is wired into four places. A Claude Code Stop hook runs it on the agent's final message and, on a bad citation, exits with code 2, which Claude Code treats as a reason to keep working, so the agent repairs its own pointers. A command reads any review from standard input or from comments already posted on a GitHub pull request. An MCP server offers the same checks to any agent as tools. And a GitHub Action audits review comments from other bots in CI using only the workflow's own token.

## Getting it running

It needs Python 3.10 or newer and has no runtime dependencies. A demo runs with one `uvx` command. `briefcheck hook print-config` prints the block to paste into Claude Code's settings. Reading a private pull request needs a GitHub token. The citation check runs offline and needs no model, while the full review Action sends the issue and diff to whichever model provider you configure.

## What state it is in

It is under the MIT licence, had 21 stars on GitHub when I checked, and was pushed to today. The repo is a week old and already at version 0.6.0, with a changelog for each release. It has about 70 unit tests across the diff parser, the hook, the MCP server and the Action, and CI runs them.

## Where it stops

It checks that a citation points at a real changed line, not that what the review says about that line is true. A reviewer can cite the right line and still be wrong about it. Citations to files outside the diff are ignored unless you ask for strict mode, so a wrong pointer into unchanged code passes by default. And it only understands citations written in the shapes it knows.

## Where I stand

Untraceable work is untrustable work, and I would rather wrap an agent in deterministic checks than ask it to be careful. This repo does exactly that for one narrow claim an agent makes all the time. The check is boring, which is the point, and it needs no model.

The first experiment I would run is the Stop hook on my own coding sessions for a week, in its default mode. I would count how often it fires and look at each case. If it catches real misquoted lines and almost never fires on a correct one, it stays. If it mostly fires on harmless formatting, it goes.

The idea worth stealing is the shape of the error. It does not just say a citation is wrong. It says why and gives the valid ranges, which is what an agent needs to fix itself in one more turn. What I would question is the default for files outside the diff. Letting those through keeps the hook quiet, but a wrong pointer into unchanged code is still a wrong pointer, so I would want to know how noisy strict mode is before accepting the quiet default.

Verdict: study, with the hook as the first trial.

## Also on the radar

- [axelered/papyrus](https://github.com/axelered/papyrus), a self-hosted service that turns documents into Markdown. Study.
- [kd-011/dossier-scribe](https://github.com/kd-011/dossier-scribe), docs whose claims cite source files and flag when those files change. Watch.
- [TarcisioPhilips/doc-lag](https://github.com/TarcisioPhilips/doc-lag), flags docs made stale by a pull request. Watch.
- [JimLiu/open-artifact](https://github.com/JimLiu/open-artifact), agent-made slides and designs saved as local files. Skip.
- [DeadInternetStudios/100x-engineer-skill](https://github.com/DeadInternetStudios/100x-engineer-skill), skip and not recommended, because its claim of formally verified code cannot be checked.
- Follow-up: [rust-anything](https://github.com/erkamyaman/rust-anything) is now at version 5 and dual licensed MIT or Apache 2.0, and [trnrt](https://github.com/RunanywhereAI/trnrt) released 0.2.0 with agent-facing APIs.
