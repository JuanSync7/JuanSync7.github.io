---
# Written by scripts/radar/sync.mjs from its source note: change the note, not this file.
title: "AgentBrakes: brakes the agent cannot lift"
summary: "AgentBrakes puts a hook and a set of commit gates in front of a coding agent, and keeps the one approval that changes them out of the agent's reach."
date: "2026-12-10"
day: "2026-12-10"
kind: "main"
category: "software-engineering"
tags: ["agents","code","tooling"]
repo: "YouthRealistic/AgentBrakes"
verdict: "study"
figure: "2026-12-10-agentbrakes"
---

"An agent must not be able to switch off its own brakes." That line sits in the README of [AgentBrakes](https://github.com/YouthRealistic/AgentBrakes), and the whole project is built around it. A coding agent that runs git will sooner or later take a shortcut. It adds `--no-verify` to push a commit past a failing check, runs a cleanup wider than it meant, or reads a `.env` file because it looked useful. AgentBrakes doesn't try to make the agent wiser. It puts two stops in front of the agent's hands, and it keeps the switch for those stops where only a person can reach it.

## Two stops before the damage

The first stop is a Claude Code hook. Before each shell command, file read or edit, Claude Code hands the guard the call as JSON, and the guard answers in one of three ways. It lets the call through, refuses it, or turns it into a question for the person at the keyboard. Each refusal or question names a rule, such as one for skipping the commit checks or one for a force push to a protected branch. On recent versions of Claude Code, a hook that crashes or runs out of time stops the call instead of letting it slip past.

The second stop is a pair of git hooks that run on every commit. They scan the staged changes for sixty shapes of keys and tokens, check the message format and refuse code files that grow past a size ceiling. All of it is bash and Python's standard library, with no packages and no network.

## The pedal on the other side

The hard part is making those stops stick. A guard the agent can edit is only a suggestion. Driving schools solved this long ago. The learner has the wheel and the pedals, but the instructor's side of the car has a second brake pedal, out of the learner's reach. The learner drives the whole lesson, and only the instructor decides when the car must stop.

In AgentBrakes the agent drives, and the owner's approval is the instructor's pedal. Before the commit hooks run anything, they take a fingerprint of the gates and their settings. If a pulled branch changes them, the next commit stops until the owner reads the change and approves the new fingerprint in their own terminal. The approved fingerprints live in the local git config, outside the files the agent works on, and the guard refuses the agent's attempts to write them.

## A ruler for any hook

The project also ships a bench, 958 sample tool calls fed to any hook exactly as Claude Code would send them. On 340 samples shared with three other public guards, the authors measured this.

| Guard | Dangerous stopped (of 172) | False alarms (of 168) | Time per call |
|---|---|---|---|
| AgentBrakes | 172 | 0 | 24 ms |
| destructive_command_guard, with extra packs | 93 | 20 | 5 ms |
| claude-code-damage-control | 82 | 30 | 38 ms |
| claude-code-security-hooks | 12 | 3 | 6 ms |

The authors are the first to say the table flatters them. They wrote the samples, so a full score shows only that the guard does what they meant. They name where destructive_command_guard wins, in speed and in breadth across Docker, Kubernetes and cloud tools, and they list five commands of that kind their own guard lets through without a word. The limits section is just as plain. The guard catches mistakes, not attacks. It sees `python3 cleanup.py` but not what the script does, and it never sees MCP tools at all. It is meant to sit on top of a sandbox, not to replace one.

It is young. The public history is 30 commits over two days from one author, at version 1.3.1 under MIT, with eleven stars.

## Where I stand

The pattern I trust for agents is mostly scripted behaviour, with the model kept for the part that needs judgment. AgentBrakes turns that pattern on the agent itself, since none of its stops asks a model anything. When in doubt about security I'd rather be strict, and the guard has a strict setting that turns every question into a refusal.

What the README can't show is the cost of keeping it. Every rule reads command text, and the authors admit a spelling nobody wrote down will pass. Is a short list of rules on top of a sandbox enough, or does a guard this size earn its upkeep? The bench, run against a real set of hooks, is where that question would start.

Verdict: study.

## Also on the radar

- [senna-lang/gokaiju](https://github.com/senna-lang/gokaiju), mutation testing for Go that builds every mutant into one test binary. Study.
- [KerpetenSH/kerpeten](https://github.com/KerpetenSH/kerpeten), a terminal code reviewer where a second model judges each finding against the code. Study.
- [beastrog/aethens](https://github.com/beastrog/aethens), an audit, with no model, of the tests that score coding agents. Study.
- [stefanpenner/git-mq](https://github.com/stefanpenner/git-mq), a merge queue in git refs for agents working in parallel worktrees. Watch.
- [LautaroAcosta/heavy-gate](https://github.com/LautaroAcosta/heavy-gate), a queue that keeps parallel agents' test runs from exhausting a laptop's memory. Watch.
- [agents-market/loop](https://github.com/agents-market/loop), a nightly review whose fixes become pull requests only when a new test fails on the old code. Watch.
