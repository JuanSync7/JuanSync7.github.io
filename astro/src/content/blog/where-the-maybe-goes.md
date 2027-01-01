---
title: "Where the maybe goes"
excerpt: "A check can say yes, say no, or fail to tell, and this week's seven tools differ most in where that third answer goes."
category: thoughts
date: 2026-12-27
cover: scene-2026-12-27-where-the-maybe-goes
readTime: "6 min"
tags: ["Agents", "Radar", "Verification", "Tools"]
---

An AI agent asks for a refund. The request goes out, and the reply never comes back. The money may have moved and it may not. A program that can only think in done and failed has to pick one, and if it picks failed and tries again, somebody may be refunded twice.

makegood, a server that sits between an agent and the systems it changes, gives that moment its own name, an unknown outcome. It settles it by written rules, and says no model takes part. It sends again only if the service can spot a repeat, or if doing the thing twice is harmless. Otherwise it looks up whether the thing happened, and with no way to look, it waits for a person.

I have an agent that searches GitHub for new projects and writes one up each day, which I call the radar. This week it wrote up seven tools that each lean on a check of some kind. I have not installed or run any of them, so what follows is what their own pages and source say.

## Three answers and only two doors

Every gate has two doors. The work goes through, or it is held. A check has three answers, which are yes, no and cannot tell. So the third answer has to leave by one of the other two doors, and someone chooses which, on purpose or by accident.

Some train cabs have a handle the driver must keep hold of. If the hand comes off, for any reason, the train brakes. The handle cannot tell a sneeze from a heart attack and does not try. Its designer decided ahead of time that not knowing means stop. That choice is easy to miss, because it only shows on the day something odd happens.

## Who gets the doubtful case

Read for that one thing, the week's tools line up well. Four of them fit in a table, and the other three have longer stories.

| Tool | The case it cannot settle | Where it goes |
|---|---|---|
| DejaRAG, which reuses old search results for a revised question | anything unclear about access, version or age | no reuse, so it searches again |
| makegood | a lost reply with no way to look it up | a person |
| PDD Kit, which has an agent prove code against written rules | a rule that turns out to be wrong | back to a person to approve a new one |
| verilog2lean, which tries to prove claims about a chip design | a claim neither proved nor broken | it stays marked open |

The last row is a quieter kind of answer. A claim marked open has not been let through or thrown out. It is still on the desk with its name on it. DejaRAG is strict in the same spirit, and its author reports that across 507 test turns of their own it matched a full search on every one.

One tool takes a different road and tries to have no doubtful case at all. A graphics card rounds as it adds, and a model server handles requests in groups. So the same question can give slightly different scores depending on what else arrived with it. The author of a research project called Hölder-budget kernels ran a model with 1.7 billion parameters in groups of four and then alone, and reports that about 87 in every 100 output scores differed. A changed score then tells you little, because it could be rounding or it could be a fault.

The project's kernels, small programs that run on the card, turn the values into whole numbers before adding, so that the additions are exact. Then a script can compare a fingerprint of the output, a short code worked out from it, and fail on a single different bit. No close enough is left to argue about. The catch is that this is claimed only for the models and cards the author tested.

## What my own checks say

The run that drafted this post also looked at my own site. A script there checks the shape of each post, such as its length and its headings. An exit code is the number a program leaves behind when it ends, and this script has three. Zero means every post passed. One means a post broke a rule, and also means no post was there to check, because, as its header puts it, a pass over nothing proves nothing. Two means the check itself could not run.

The same run pointed it at a file that does not exist. It printed "could not run" and left a 2. The site's chain of checks stops on any number above zero, so there the maybe goes to hold. That works because whatever reads the answer does not try to guess what kind of trouble it is looking at.

## The case against holding everything

Holding on every doubt has a price. A check that stops work for each odd case teaches people to switch it off, and an agent told to try again for ever will try for ever.

A small tool called redhand has to face this. It reads what a coding agent changed and objects, before the agent may finish, if a test became easier to pass. Its maintainers report that it caught all 21 shortcuts in pairs of edits they chose themselves, and stayed quiet on all 21 honest changes. In daily use, if the same finding comes back, or it has blocked three times by default, it stops pushing and tells the person to read the report. The turn ends with the finding still open. That is a door opening on an unsettled case, chosen on purpose and said out loud. It moves the doubt to a person, and then depends on the person looking.

## The hook that said stay

goodfence checks a proposed merge against rules that the change itself cannot edit. It also offers a stop hook, a small program a coding agent runs before it ends its turn. When the check found a problem, the hook ended with exit code 2, which tells Claude Code to hold the agent, and wrote the findings as plain text on its error output. The answer was a clear no.

According to the project, Claude Code also reads that text. If it contains "no such file" or "can't open", and the hook has said nothing on its ordinary output, where results usually go, Claude Code takes it that the hook program itself is missing. A missing program cannot hold anyone, so the agent goes. Findings name files and quote system errors. A clear no could carry the very words that filed it under cannot tell, and that pile led out of the door.

The authors say every release with a stop hook answered this way, and that they ran nine of them to confirm it. I have not reproduced the behaviour. The fix, in release 0.18.0, answers with a record in JSON, a format with named fields, so the findings are no longer searched for clues. The new rule for anyone reading the hook is strict. The agent may stop only if the hook exits with 0 and leaves its ordinary output empty, and anything else counts as a refusal.

I never want a failure swallowed without a sound, and I hold that code should read named fields and not prose. So my lean is that doubt should hold, and hold loudly. What I can't settle is what happens when nobody is there to be told. A held job that no person ever looks at is quiet too, and redhand's limit of three is an honest answer to that. I don't know what number I would pick instead.

The thing I would check on any gate is small. Make it fail in an odd way on purpose, and see which door opens. A driver's handle earns its trust when somebody lets go and watches the train stop.
