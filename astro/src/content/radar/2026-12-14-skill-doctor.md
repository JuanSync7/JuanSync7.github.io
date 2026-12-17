---
# Written by scripts/radar/sync.mjs from its source note: change the note, not this file.
title: "skill-doctor: why a skill never fires, measured"
summary: "skill-doctor checks installed agent skills for the silent mistakes that stop one loading, then measures in fresh headless sessions how often a description makes the agent pick its skill up."
date: "2026-12-14"
day: "2026-12-14"
kind: "main"
category: "ai-and-agents"
tags: ["agents","evals"]
repo: "skillnest-dev/skill-doctor"
verdict: "study"
figure: "2026-12-14-skill-doctor"
---

A broken agent skill does not complain. Name the file `skill.md` when the tool wants `SKILL.md`, or type `allowed_tools` where it wants `allowed-tools`, and nothing is printed. The skill is skipped, or the setting is dropped, and all its author sees is an agent that never reaches for it. [skill-doctor](https://github.com/skillnest-dev/skill-doctor) is a small tool for that silence. It asks two questions in order. Can the skill load at all? And once it loads, does the agent ever pick it?

## The mistakes that make no noise

The first half is a Python script with no dependencies. It walks the three places Claude Code reads skills from, a personal folder, the project's folder and installed plugins, and reads every skill file with no model involved. What it finds falls into two groups.

| Group | Examples from its rule list |
|---|---|
| Will not load | a wrong file name, a blank line before the header, an unquoted colon in the description, no description, a credential in the file |
| Loads, but will not trigger | a description that never says when to use the skill, a trigger phrase past the point where the listing is cut, a misspelt key that is ignored, two skills with one name |

It also compares descriptions word by word and warns when two skills share enough words to compete for the same request. The script prints JSON and exits with 1 on an error, so it can run in CI for a repository of skills.

## Pulling every cord

The second question is harder, because a skill can pass all of that and still never wake. When a session starts, the agent sees only each skill's name and description.

A big old house had a board of bells below stairs. Each bell hung over a name, and a cord in each room ran to one of them. Nobody in the kitchen could tell a cord that had come off its crank from a room that was simply quiet. The only test was to go upstairs, pull every cord and have someone watch the board. Here the description is the name under the bell and a request is the pull. The first script checks that each cord is tied on. The second one pulls them.

It takes a file of prompts, each marked as one that should load the skill or one that should not. For every prompt it starts a fresh headless session, one with no screen and no person, watches the stream of events for the moment the skill is loaded, and stops the session there. Then it reports recall, the share of the right prompts that loaded the skill, and the false trigger rate, the share of the wrong ones that did. A flag swaps in a new description for the test without touching the file, so an old wording and a new one are scored on the same prompts.

## What it took to measure

The commit history is the most honest part of the repository. The trigger test was added, taken off the main branch the same day "until it is verified on a real Claude Code install", and put back once it was. The fixes in between show how easy this is to measure wrongly. Sessions started in a temporary folder did not load project skills. Limiting the tools hid them as well. And the agent often looks around before it loads a skill, so its first tool call is not its decision.

The proof is still thin. The commit that restored the test reports four prompts out of four on one Mac, and the test file in the repository holds eight. Its own instructions say to treat a difference of one prompt as noise. While the test runs it copies the skill into the project's skills folder and removes it afterwards, and every prompt spends the account's usage. A third script compares a skill with similar ones by fetching them from the skills directory that publishes the tool, so the tool also promotes that site. The name is crowded too, since one web search returned five other projects called skill doctor. This one is two weeks old, with 18 commits, no tagged release and 11 stars, which measure attention and not quality. It ships as a skill, and any skill or plugin needs a security review before use.

## Where I stand

I hold that anything that can be a deterministic check should be one, so it is a reflex and not something to remember. The first script is that for skills. I also treat a language model as a statistical machine whose output is only as good as its input. A description is about the smallest input there is, so a rate over many prompts looks like the fair way to judge one.

What I don't know is how many prompts make a rate worth trusting. Would sixteen tell me anything a second run would not undo? Would I keep a prompt file beside every skill and run it again each time the model changes? And is a skill I hid on purpose a warning I want to read on every run?

Verdict: study.

## Also on the radar

- [Sh0oya/agent-stack-lint](https://github.com/Sh0oya/agent-stack-lint), a read-only linter for the agent configuration in a repository that finds duplicate MCP servers, skills that look unused and stale paths, with no model. Study.
- [lou1sxluv2302/trust-the-exit-code](https://github.com/lou1sxluv2302/trust-the-exit-code), a plugin of agents and skills built on moving each rule from what the agent remembers to a tool that fails the build. Study.
- [petar-nauka/project-harness](https://github.com/petar-nauka/project-harness), a standard of 38 rules with templates and read-only checks for the instruction, memory and knowledge files around an agent. Study.
- [interstellarninja/auto-hillclimb](https://github.com/interstellarninja/auto-hillclimb), a loop that keeps a change to an agent harness only if it beats an unchanged control and holds on cases kept out of the search. Watch.
- [ranajahanzaib/mcp-agent-skill-supply-chain-scanner](https://github.com/ranajahanzaib/mcp-agent-skill-supply-chain-scanner), six static rules, a hash lockfile and signed reports for skill and MCP bundles. Watch.
- [anomalyco/tear](https://github.com/anomalyco/tear), deterministic simulation testing that replays a failure exactly, with 1,753 stars in four days and an install prompt that should wait for a security review. Watch.
- [Urbelis/prune-tests](https://github.com/Urbelis/prune-tests), a skill that proposes which tests to cut and checks the kept ones still catch a planted bug, with a licence that is unconfirmed. Watch.
