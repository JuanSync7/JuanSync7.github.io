---
title: "Who makes the call on an agent's work"
excerpt: "Six new open-source tools came up on my repo radar this week, and every one takes the final say on an agent's work away from the agent."
category: thoughts
date: 2026-12-06
cover: facet-solid~12
readTime: "6 min"
tags: ["Agents", "Radar", "Verification", "Tools"]
---

A coding agent asks to run `npm test`. Before it reaches the shell, the program running the agent pauses and hands the request to a tool called Ratchet. About 1.8 milliseconds later the answer comes back. No, run `pnpm test` instead, and here is the rule that says so. The command never runs, and no model sat anywhere in that decision.

That example is Ratchet's own, and it was the last of six picks a daily search of mine turned up this week. Each day an agent searches GitHub for new repos that touch my interests and writes one up, a set-up I call the radar. Read in a row, the six share one move. Each takes a word an agent is quick to say, such as "done", "safe", "proven" or "allowed", and gives the final say on it to something that can't be talked round.

I play badminton, and the sport settled this kind of argument a while ago. At the big tournaments, a player who thinks a line call is wrong can challenge it, and a camera system replays where the shuttle landed. Nobody asks the player, however good their eyes are. And the replay only rules on lines. A fault at the serve is still called by an official. In this picture the model is the player. Each tool is the camera, and the honest ones say which lines they can see.

## A different judge in every repo

safe-anything is a scanner that reads a coding agent's own settings, hooks and skills, the files that decide what the agent may run, and checks them with 110 fixed rules and no model. Its README says a clean scan means none of those 110 problems were found, not that the code is safe. AI4FPV lets an agent prove things about a chip design with open-source solvers, maths that checks every state the design can reach. The solvers decide, every result comes back with the exact script that produced it, and the agent's method includes rules like "a timeout is not a pass". Tesseract, an open chip for running language models on an FPGA card (a chip whose wiring can be changed after it is made), names one C simulator as its judge, and the hardware and firmware have to agree with it bit for bit.

Enterplace, a gateway between a team and the model providers it calls, writes each decision into a log where every entry carries a fingerprint of the one before, and only then forwards the request. A request it can't record is refused. Diderot, a memory for a team's chat, tickets and agent sessions, puts a read permission on every stored item and cites a source in every answer. Ratchet checks the rules in an agent's instruction files inside the agent's own hooks, before anything runs.

## Where each camera stops

Each one also writes down what its camera can't see. safe-anything doesn't follow data through a program. Diderot searches by meaning only, so an exact ticket number can slip past it. AI4FPV says nothing about signals that cross between clocks. A camera that says which lines it can't see is one you can plan around.

The best case against all this is that a model can judge things no fixed rule can reach, like whether a change makes sense or a test tests anything at all, and models keep getting better at checking their own work. A scanner with 110 patterns will never see the 111th problem. The tools concede part of it themselves, and safe-anything lists its own false positives next to its results. The bet these six make is that narrow and certain beats broad and usually right at the gate, and that judgment belongs in the steps around it.

## What never made the list

The searches behind those picks threw a lot away. On three different days a run of new repos named after well-known desktop apps "for Windows 10/11" turned up, all made within days of each other, the shape of an installer lure. Another day brought "gateways" that reused the login of a consumer chat app as free model access. And one tool claimed that a family of AI models had planted rules in people's repos on purpose, with nothing in its own code to back the claim and no tests.

The test was the same one the six tools run, applied by the search. A claim the repo couldn't back from its own contents didn't get a say.

## What happens on a bad day

A judge is a program, and programs fail. What happens when the check itself breaks is where the tools part ways. Enterplace refuses any request it can't record, so a broken log stops traffic. Ratchet does the opposite by default. An internal error, bad input or a hook that runs past its time budget exits quietly and lets the call through, and the event is logged for a later look. Its changelog lists closed bypasses, one of them an agent that could mute the very rule holding it.

Both defaults have a case. A guard that blocks everything when it breaks gets switched off. One that waves everything through can stay broken for a week unnoticed. I'd rather a failure be loud than invisible, so the first thing to check in Ratchet is whether its `doctor` command, which reports those quiet passes, makes them loud enough.

## One more line to check

The radar scores every repo against a list of my interests, and one line on that list reads "prefers deterministic kernels and checks over prompts". The list was set up as a default, and I haven't reviewed it yet. A search that rewards that line will find tools that match it. So six picks out of six sharing the pattern may say less about where open-source tools are heading than about the list that chose them. The pattern this post is built on could be the radar agreeing with itself.

That doesn't undo what the six repos do. The judges are in their code, and the limits are in their own documents. But it moves the question. The radar's daily reports already say what their searches couldn't see, such as the trending pages that never answered all week. What they don't yet say is which way the list leans.

I haven't installed or run any of these tools, so none of their judges has been tested here under pressure. Would AI4FPV's agent still refuse to add an assumption when told to make a failing proof pass? Would Tesseract's tests catch a bug planted in one of its multiply units? Those can be checked. What stays open is whether this pattern is in the field or in the lens, and that won't be settled until the list is reviewed or a week turns up strong picks the list wouldn't reward.

The six write-ups are on the radar, one for each day it ran: [safe-anything](/radar/2026-11-30-safe-anything/), [Diderot](/radar/2026-12-01-diderot/), [Enterplace](/radar/2026-12-02-enterplace/), [AI4FPV](/radar/2026-12-04-ai4fpv/), [Tesseract](/radar/2026-12-05-tesseract-npu/) and [Ratchet](/radar/2026-12-06-ratchet/).

Back to that `npm test`. The refusal took 1.8 milliseconds and no model, and it was only ever as good as the rule someone wrote for it. A camera on the line is the same, and so is the radar. Each can be trusted as far as someone has checked where it points.
