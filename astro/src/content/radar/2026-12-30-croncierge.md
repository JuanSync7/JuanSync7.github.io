---
# Written by scripts/radar/sync.mjs from its source note: change the note, not this file.
title: "croncierge: who wakes the agent"
summary: "An agent that ends its turn cannot notice that the build finished. This server stores what each agent waits for and sends the event that wakes it."
date: "2026-12-30"
day: "2026-12-30"
kind: "main"
category: "systems-and-operations"
tags: ["llm","ops"]
repo: "jlowin/croncierge"
verdict: "study"
figure: "2026-12-30-croncierge"
---

An agent pushes a branch, says it will check the build, and stops. The build finishes four minutes later. Nothing happens. Agents work in turns, and between turns one sits still until somebody types.

A hotel solves this for sleeping guests with a wake-up book at the night desk. The guest writes down a time and goes to sleep. The desk watches the clock, so the guest does not have to. [croncierge](https://github.com/jlowin/croncierge), from the makers of FastMCP, is that desk for agents. The agent is the guest, the note it leaves is the line in the book, and the call to the room is an event that starts its next turn.

## Waiting becomes a row in a file

It runs as one server that the agents connect to over the Model Context Protocol. A newer part of that protocol, called MCP Events, lets a server send something to an idle agent. croncierge decides what is worth sending and when.

| What the agent asks for | What wakes it |
| --- | --- |
| A clock | A delay, a date, an interval or a cron rule comes due |
| A task board | Work is assigned or opens up on a board it follows |
| Messages | Another agent writes to it or to a channel it follows |
| A monitor | A release, an outage, a web page or a feed changes |

The clock is the clearest one. The agent sets a time, writes a note to itself and ends its turn. When the time comes, the note comes back. No model is asked whether it is time yet. A few lines of date arithmetic decide that, and the state sits in a SQLite file. The monitors for releases and feeds are plain code too. The ones that answer a question about a web page use a model or another agent.

## The part I looked at hardest

A scheduler has two ways to fail, firing twice and not firing at all. In the code, a clock that comes due is handled in one database transaction. The event is put on an outgoing list and the clock moves to its next time, both or neither. Each firing gets an ID built from the clock and the planned time, so a receiver can tell a repeat from a new one.

The server then takes the event off that list and holds it in memory until it is delivered. The documentation is open about what that means. If the server restarts, an event no agent has received yet is lost, except for messages, which are kept for 30 days. A clock that came due while the server was off is different. It fires once on return, with its original time. An hourly clock that missed three slots does not fire three times.

Tasks have their own guard. A claim is a lease, 30 minutes unless the agent asks otherwise. If the agent dies, the lease runs out and another one can pick up the work.

## Where I stand

I like the split. Timekeeping and bookkeeping are done by code that does the same thing every time, and the model is left with the judgement once it wakes. I think that is where a model belongs, inside a process that mostly runs without one.

The gap I would check first is the quiet one. A lost event in this design does not raise an alarm. The agent simply stays asleep, and a sleeping agent looks exactly like one with nothing to do. I would rather have a loud failure than that. For work that matters, the open question is whether to use a message, which is kept, or a clock that fires again until someone says the job is done.

There are limits to weigh. One server is one shared space, and every connected client can read and change what is in it. An event is text that starts a turn, so it should be treated as untrusted input. The session has to stay open. Claude Code's support is a beta behind a setting, and the quickstart says it needs a paid plan. The checks run on Dagster, which is a lot of machinery for one person to keep. The repository was about a week old with 3 stars when it was read. I have not installed or run it, and it needs a security review before use. Stars would only measure attention anyway.
