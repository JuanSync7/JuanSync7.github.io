---
# Written by scripts/radar/sync.mjs from its source note: change the note, not this file.
title: "Skill Transplant: rewrite, don't install"
summary: "Skill Transplant takes in a stranger's agent skill without installing it, scanning it as data and writing a native copy from notes made by a pass that cannot act."
date: "2026-12-07"
day: "2026-12-07"
kind: "main"
category: "ai-and-agents"
tags: ["agents","security","evals","provenance","isolation"]
repo: "tonydzi/skill-transplant"
verdict: "study"
figure: "2026-12-07-skill-transplant"
---

In one run of a hundred bug-fixing tasks, a coding agent with no skill installed solved 93. With a popular test-first skill installed, it solved 79. The run is by the author of Skill Transplant, and it is why the project asks two questions of a stranger's skill. Is it safe to load, and does it help?

An agent skill is a folder of text that a coding agent such as Claude Code or Codex reads and obeys, often with scripts, hooks and permission grants attached. Installing one is close to running someone else's code. [Skill Transplant](https://github.com/tonydzi/skill-transplant) is itself a skill, about 300 lines of Python and one instruction file, that takes a foreign skill in without ever installing it.

## Two readers and a wall between them

The skill runs in six steps. It fetches the foreign skill into a quarantine folder outside every skills directory, records a hash of every file and scans it. Then comes the new part. A first pass, with no shell, no network and a fresh context, reads the foreign text as quoted data and writes a method card, a JSON file of the skill's purpose, steps and anything suspicious. A second pass sees only that card and a profile of the local machine, never the foreign files, and writes a native copy for this operating system, this agent and these paths. Scripts, hooks, MCP server configs and permission grants are never carried over. The copy opens with a line naming its source, commit and licence, and nothing is installed without a yes.

This is the clean room that Phoenix Technologies used in the 1980s to clone the IBM PC's BIOS. One team studied IBM's code and wrote a plain specification. A second team, who had never seen that code, built a new BIOS from the specification alone. There the wall kept out copyright. Here it keeps out instructions. The pass that reads a hostile line cannot act on it, and the pass that can act never reads it.

## What the scanner catches

The scanner is plain regular expressions with no model in it, so a folder always gets the same answer, each finding marked BLOCK, REVIEW or INFO. It looks for download-and-run lines, reads of credential folders, known data-drop hosts, hidden Unicode characters and phrases that try to override the agent.

The author injected 22 kinds of attack into 18 real third-party skills. The first version blocked 234 of 270 plain attacks. After a different model found seven bypasses, such as a zero-width joiner splitting the word "ignore", the current version blocks all 270 and flags all 126 obfuscated ones at least for review, with no false block on the 18 originals. The test suite deletes each rule in turn and checks that its fixture then fails. The README says plainly that the author wrote both the rules and the first attacks, so 270 of 270 is optimistic, and that a clean scan never means safe.

## The result that cuts both ways

On those hundred tasks the transplanted copy also solved 79, then 80 in the later version. It kept the method faithfully, and the method itself was the problem, by the author's reading a "write the minimum code" line that makes agents stop early. On a second set of tasks, with skills for Obsidian's note syntax, the original and the copy both beat no skill. So the transplant adds safety and portability, not quality, which is why it ends with an eval gate comparing no skill, the original in a sandbox, and the copy.

It is one week old, at version 0.2.0, MIT licensed, with one star, five commits made on one day and no issues filed. The results file lists the raw run files behind its A/B table, but they are not in the repository. Like any skill, it should be read in full before it goes into a skills folder.

## Where I stand

I don't fork people's code and use it as it is. I rewrite it until it fits how I think, because I can't maintain what I don't understand. Skill Transplant turns that habit into a procedure for skills. When in doubt about security, I would rather be strict, and refusing to carry over any script or hook is strict.

The same results hold a warning I need. I refactor everything, and the transplant shows that a faithful rewrite can keep a bad line as well as a good one. So the open question is whether the rewrite earns its cost over a pinned, fully read copy plus a test of whether the skill helps. How often does a no-tools reader flag something the scanner missed?

Verdict: study.

## Also on the radar

- [boscofoulsham/skill-ab-eval](https://github.com/boscofoulsham/skill-ab-eval), the same tasks with and without a skill, with honest intervals. Study.
- [skillland-io/skills](https://github.com/skillland-io/skills), three skills that check and fix skill folders against the published guidance, each rule quoting its source. Watch.
- [Adjureee/mcp-bench](https://github.com/Adjureee/mcp-bench), a model-free scorecard for MCP servers, from hidden instructions to token cost. Watch.
- [sourcesense/souk](https://github.com/sourcesense/souk), a project-scoped lockfile and sync for skills, plugins and rules pulled from git registries. Watch.
- [musbabaff/rulebench](https://github.com/musbabaff/rulebench), a linter and worktree A/B bench for instruction files. Watch.
- [lifetime42/pi-retro](https://github.com/lifetime42/pi-retro), an improvement loop for the pi agent where a judge and a benchmark gate every change. Watch.
- [emilmsh/show-your-work](https://github.com/emilmsh/show-your-work), a Claude Code plugin that opens each cited source at the cited words. Watch.
