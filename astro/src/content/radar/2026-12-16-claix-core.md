---
# Written by scripts/radar/sync.mjs from its source note: change the note, not this file.
title: "claix-core: a guard that decides before the write"
summary: "claix-core answers one question for an agent, whether a SQL write may run, with a parser, a read and rules kept as files, and it can write the undo before the write happens."
date: "2026-12-16"
day: "2026-12-16"
kind: "main"
category: "systems-and-operations"
tags: ["llm","ops"]
repo: "claix-dev/claix-core"
verdict: "study"
figure: "2026-12-16-claix-core"
---

Give an agent a database and two answers usually come up. Make its role read-only, and it can no longer do the job it was given. Put a second model in front to judge each statement, and the judge can be talked round. [claix-core](https://github.com/claix-dev/claix-core) tries a third answer. It is a small server the agent asks before it runs a write. The reply comes from a parser, a read and a set of rules kept as files, and no model is called along the way.

What sets it apart is how it treats doubt. Whatever it cannot prove allowed, it denies.

## What happens to one statement

Take `delete from orders`, the mass delete in the project's own quick start. The guard parses it first. On PostgreSQL it uses the database server's own parser, packaged as a library, so it reads what the database will read. A statement it cannot classify is denied.

Next it looks for a permission. Rules are small YAML files, one per kind of operation, meant to live in version control beside the code. The sample rule for deletes allows one order at a time. A write that no permission covers is denied, so a rule about `DELETE` says nothing in favour of a `DROP`.

The third step is the one that makes it more than a pattern match. The guard opens a read-only session and rebuilds the rows the statement would touch as a plain read. Every rule is compiled into one query, and the database answers with a single row of counts. So a rule is judged on the rows, not on how the SQL looks.

| Statement | Verdict | Why |
|---|---|---|
| `delete from orders` | deny | it touches more than one row |
| `delete from orders where id = 2` | allow | one row, as the rule permits |
| an update that cancels an order | needs approval | the rule asks for a person |

A value the rule cannot know, such as a column left to its default, counts as unknown, and unknown denies.

## A frame of levers

The idea is older than software. In a railway signal box, a row of tall levers works the signals and the points, the moving rails that send a train one way or the other. Under the floor, steel bars slide between the levers and lock them. The lever for a signal will not move until the points for its route are set. While it stays pulled, every lever that would send a second train across that route is held fast. Nobody asks the signalman to judge. The rules were cut into steel by someone who had time to think.

claix-core's rule files are those bars. They are written ahead of time, changed only where a change is reviewed, and applied the same way to every statement.

The lever frame also shows the weak point. In a signal box the locking sits between the hand and the signal, so a locked lever cannot be pulled at all. claix-core sits beside the path. Its documentation says plainly that it does not run the statement and that the caller does. An agent that skips the question, or holds a database role that can write anyway, is not stopped. The rows can also change between the answer and the write.

## The undo, written first

A rule file can switch on rollback. When a write is allowed, the guard builds the reverse SQL from the rows as they stand, before anything changes, and stores it as a file or posts it to a signed webhook. If that capture fails, the write is denied. It never runs the restore itself.

The project is under two weeks old, with 24 commits from two authors and 3 stars, and it is the open core of a hosted product. The claim about the database's own parser holds for PostgreSQL. For MySQL, SQL Server and SQLite the guard reads statements with a strict parser of its own that refuses what it cannot place. Undo scripts for schema changes exist for PostgreSQL only. A helper that drafts rules from plain language does call a model, though the check never does. Stars measure attention, not quality.

## Where I stand

When I am in doubt about security I would rather be strict, and a guard that denies on doubt is that habit written as code. I also hold that whatever can be made deterministic should be, so it happens by reflex and nobody has to remember it. The check here fits both.

What I can't tell from reading is whether the asking survives real use. Would I trust a guard that my agent has to remember to call? Or does it only count when my own code makes the call and the agent has no other way into the database? And how much can change in the rows between the answer and the write?

Verdict: study.

## Also on the radar

- [soulsteads/soulsteads-agent-gateway](https://github.com/soulsteads/soulsteads-agent-gateway), a gateway that gives an isolated agent named operations and keeps the provider key to itself. Study.
- [aws-samples/sample-network-guardrails](https://github.com/aws-samples/sample-network-guardrails), eight network rules, each proven on a correct network and on a copy with one planted mistake. Study.
- [withsay-ai/withsay](https://github.com/withsay-ai/withsay), a check of what an agent says it did against git and a re-run of the tests, with a very fast history. Watch.
- [ashanpicture-hue/narrowband](https://github.com/ashanpicture-hue/narrowband), a proxy that trims MCP tool descriptions, with savings that are example figures so far. Watch.
- [proofofian/agent-budget-conformance](https://github.com/proofofian/agent-budget-conformance), tests of whether an agent wallet's spending limits hold when pushed. Watch.
- [aymendn/gw](https://github.com/aymendn/gw), a local MCP gateway that loads tools on demand and asks before a write, which needs a security review before use like any plugin. Watch.
- [amodelaweb/composer](https://github.com/amodelaweb/composer), one MCP server where the agent writes a script and the host runs it in a sandbox, published with no licence. Watch.
