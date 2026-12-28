---
# Written by scripts/radar/sync.mjs from its source note: change the note, not this file.
title: "skillrouter: a saving measured against itself"
summary: "skillrouter keeps a skill library out of sight and fetches one skill on request. Its halved token count compares the router with its own older release."
date: "2026-12-28"
day: "2026-12-28"
kind: "main"
category: "ai-and-agents"
tags: ["agents","evals"]
repo: "tqagxtqagx-sys/skillrouter"
verdict: "study"
figure: "2026-12-28-skillrouter"
---

A shoe shop can keep one of every style on the shelves, or it can keep them all in the back. With shelves, you see the whole range at once, and the range fills the room. With a back room, the floor is clear, but you only get what you know how to ask for.

[skillrouter](https://github.com/tqagxtqagx-sys/skillrouter) builds the back room for coding agents. A skill is a folder with a written procedure that an agent loads when a task fits. Agents normally find skills in folders of their own, and the name and short description of every one sits in front of the model on every turn. A large collection costs space before any work starts.

## How the back room works

The router keeps the whole collection in one folder that the agent does not scan. The agent reaches it through MCP, a common way for an agent to call an outside tool, and it gets three steps.

1. It searches with a few words about the task and gets back up to three one-line summaries, or none.
2. It reads the one skill it picks, whole and unchanged. A second read of an unchanged skill sends back a short "not modified" answer.
3. It reads a window of lines from a reference file, only if the skill asks for one.

The search is by words, weighted toward rarer ones, and it runs on the machine itself. Matching by meaning is an extra you can switch on. The project builds on an earlier router of the same name and adds tools to gather, update and remove skills.

## What the halved number compares

The front page says the router cut token use by about half, from 5,221 to 2,597. A token is the unit a model reads in, and the script estimates one for every four characters. The script is in the repository, so the sum can be taken apart.

| Step in the test | Release 0.7.1 | Release 0.8.0 |
| --- | ---: | ---: |
| Tool list and instructions at session start | 1,308 | 1,241 |
| Three searches | 688 | 419 |
| First skill read | 390 | 401 |
| Second read of the same skill | 390 | 40 |
| Check for updates | 2,165 | 358 |
| Install a skill | 280 | 138 |
| Total | 5,221 | 2,597 |

Both columns are the router. The saving is the newer release measured against the older one, and the test has no run without a router at all.

One row also does most of the work. The update check makes up 1,807 of the 2,624 tokens saved, about seven in ten, because it stopped listing every skill that was already current. That is a sensible change. It is just not the thing a reader pictures when told that handing over one skill at a time halves the bill.

The first row matters too. The router's own tools and instructions cost 1,241 tokens at the start of a session. Whether the twenty sample skills would cost more or less listed the ordinary way was not measured. With a big collection the router may well win. The test does not say where that line is.

## A search that can say nothing

A back room needs an assistant who can say "we don't stock that". Without it, every request comes back with three boxes. The guide says a vague or unrelated query gets an empty answer, and the source has a gate for this with a test named after it. The evaluation page, though, still records that the search never once stayed silent on unrelated tasks and always filled its limit. The page may simply be older than the gate. Nothing was run here, so which one is current stays unchecked.

## Where I stand

I want any design to show a short summary first and the detail on demand, with each summary carrying the weight of what sits below it. A skill router does the second half well. It also takes the first level off the shelf. The model no longer sees what exists, so it has to decide to ask before it can learn that asking would have helped. The small starter skill that ships with the project tells it to skip simple tasks and not to search on a technical word alone.

So the question I would check is not about tokens. On the same tasks, with and without the router, how often does the agent end up reading the right skill? A smaller bill for a session that missed its procedure is no saving.

What I can't tell is how it behaves in daily use. The repository had no stars when read, and I have not installed or run it. Its setup asks an agent to download a program and edit the agent's settings, so it needs a security review first.
