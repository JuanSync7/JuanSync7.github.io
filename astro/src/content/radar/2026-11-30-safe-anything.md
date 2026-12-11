---
# Written by scripts/radar/sync.mjs from its source note: change the note, not this file.
title: "safe-anything: scanning the files that decide what your coding agent may do"
summary: "safe-anything scans an agent's own settings, hooks and skills with fixed rules, and says plainly that a clean scan is not proof of safety."
date: "2026-11-30"
day: "2026-11-30"
kind: "main"
category: "ai-and-agents"
tags: ["agents","evals"]
repo: "erkamyaman/safe-anything"
verdict: "study"
figure: "2026-11-30-safe-anything"
---

The riskiest file in a modern repo may not be any of its code, but the small settings file that tells a coding agent it may run any shell command without asking.

## A scanner for code and for the agent around it

[safe-anything](https://github.com/erkamyaman/safe-anything) is a security scanner, written in Rust, that you point at a folder. It reports injection bugs, leaked secrets, risky config, vulnerable dependencies, and the setup of the coding agents that work in that folder. That last part is the reason to look. Tools such as Claude Code, Codex and Cursor read settings files, MCP server lists, hooks and skills that decide what they may run, and those files rarely get the review that code gets.

It is for developers and teams who let agents work in their repos, and for anyone about to install someone else's skill or MCP server. Here is one concrete case. You clone a repo that ships a `.mcp.json` and a `.claude/settings.json`. Before opening an agent in it, you run one command, and it tells you that the settings pre-approve every shell command and that one MCP server is started with an unpinned `npx`, which would run whatever version was published last.

## How it works

It walks the folder once in parallel, using the same file walker as ripgrep, and respects `.gitignore`. It reads each file once and runs every rule that applies as a compiled regular expression, a fixed text pattern. Where a pattern alone cannot tell good from bad, it parses the file instead. MCP configs are read as JSON, Dockerfiles stage by stage, and every common lockfile is read for its exact versions. Nothing is executed.

There are 110 rules, each tied to a CWE weakness id and an OWASP category. The agent rules cover settings that bypass permission prompts, a blanket allow on the shell, auto-approving every MCP server in a cloned repo, unpinned or plain-HTTP MCP servers, tokens stored in plain text, and `curl | sh` in hooks. It reads the files of about a dozen agents, and any `SKILL.md`.

Output is a report on screen, JSON, or SARIF, the format GitHub's code scanning reads. It exits with 1 on a high or critical finding, so it can be a pre-commit or CI gate as it is. A baseline file records known findings by rule, path and a hash of the line, so an older codebase fails only on new ones.

## Getting it running

`cargo install safe-anything` or `npx safe-anything .` installs it, and `safe-anything .` runs it with no config and no account. The only network call is the dependency check, which sends package names and versions to OSV.dev, a public vulnerability database, and `--offline` turns that off. It is also an MCP server, a Claude Code plugin with a triage skill, and a GitHub Action.

## What state it is in

It is under the MIT licence, had about 890 stars on GitHub when I checked, and was pushed to yesterday. The repo is eight days old and at version 1.1.0, from the same author as rust-anything. It has around a hundred test files and a fixture-driven contributing guide. The README reports scans of nine public repos, with every finding read by hand and false positives named, including that its own noisiest rule fires on any HTML built from a variable.

## Where it stops

It matches known patterns and does not follow data through a program, and the README says a clean scan means none of its 110 problems were found, not that the code is safe. Tests and fixtures are mostly skipped by default. Files over 2 MB, build folders and minified code are not scanned.

## Where I stand

When in doubt about security I am strict, and I want anything that can be a deterministic check to be one. This is that, for a layer I mostly review by eye. Agent settings, hooks and skills are code that decides what runs on my machine, and here they are checked with fixed rules and no model.

The first experiment would be a scan of my own repos, with `--offline`, before turning on anything that phones out. I would read every agent finding by hand. If it flags something real in my own agent settings that I had missed, it goes into CI. If its agent rules only restate what I already know, I would still keep it as a check before installing a third-party skill.

The idea worth stealing is the honest boundary. It names what a clean scan does not mean, and lists its own false positives next to its results. What I would question is the breadth. Code, secrets, mobile, cloud and agent rules in one eight-day-old tool is a lot for one maintainer, so I would watch how the agent rules keep up as the agents change their config formats.

Verdict: study, with an offline scan as the first trial.

## Also on the radar

- [Moh4696/inkworks-skill](https://github.com/Moh4696/inkworks-skill), a skill that builds moving 3D explainer pages styled as engineering drawings. Study.
- [YusufSizmaz/bekci](https://github.com/YusufSizmaz/bekci), an offline scanner for skills, MCP servers and hooks. Watch.
- [B1MAS/agent-sentry](https://github.com/B1MAS/agent-sentry), a local scanner and policy gate for agent skills. Watch.
- [tornikeo/declaude](https://github.com/tornikeo/declaude), skip and not recommended, because its claims of deliberate sabotage are not backed by evidence in the repo.
