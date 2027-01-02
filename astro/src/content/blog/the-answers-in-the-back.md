---
title: "The answers in the back of the book"
excerpt: "Seven tools on my repo radar this week check an agent's work, and the careful ones spend as much effort guarding the check as running it."
category: thoughts
date: 2026-12-13
cover: wire-object~13
readTime: "6 min"
tags: ["Agents", "Radar", "Verification", "Tools"]
---

Most school maths books print the answers at the back. It's a kind design. A learner works a problem, turns to the last pages and finds out at once whether they got it right. It only works while the learner wants to learn. On a night when they just want the homework finished, the same pages are the fastest way to a full sheet of right answers and nothing behind them.

An exam is the other design. The questions are much the same, but someone else holds the answer sheet, and the person being marked never touches it.

Each day an agent searches GitHub for new repos near my interests and writes one up, a set-up I call the radar. This week it wrote up seven. Read in a row, most of them are not really about checking an agent's work. They are about where the answer sheet is kept.

## Five ways to keep the sheet out of reach

AEL is a typed spec that sits in a folder beside the code. It names each part of a system, what that part must not use, and the decision behind the rule. A command checks the code against it with no model involved. Once the folder is committed it is read-only, and a change to it fails the check until someone accepts the change.

AgentBrakes puts a guard in front of a coding agent's shell commands and commits. Its README has the line the whole week could hang on, "An agent must not be able to switch off its own brakes." The approval that changes the guard lives outside the files the agent works on.

The other three do the same thing in other places.

| Tool | What the agent could quietly change | Where the tool keeps it |
|---|---|---|
| relock | the agent's own memory of a rule | only a trusted signal such as a real tool or test failure may rewrite it, never the model's own report |
| LeanHardware | what counts as proof that a chip design is right | a spec frozen before the design is written, and a proof checker the model can't steer |
| Skill Transplant | the instructions inside a stranger's skill | one pass reads them and can't act, a second pass acts and never reads them |

Two picks sit outside the pattern, and bending them to fit would be its own small cheat. Garmr is a gateway that holds the most a request could cost before sending it. Figure Police measures a figure at the size it will be printed. Both are fixed checks, and neither is about who may change the check.

## Then the old picks came back

Sunday's search also goes back over every project the radar has recommended and asks what changed. Mostly that turns up version numbers. This week it also turned up tools breaking their own locks in public.

Ratchet, last Sunday's pick, enforces the rules in an agent's instruction files. Its new release notes say a rule that denied writes to a folder could be walked around by one of the oldest moves in a shell, changing into the folder first and deleting from there. That is fixed now, along with a list of other ways round. The same release adds a small pack whose one rule stops an agent editing the rule files themselves. The notes say to add it "where people, not agents, change the rules."

AgentBrakes went further. Its authors collected fourteen public cases of agents deleting a home folder or resetting a live database, and ran the published command from each against their own guard. Three got through. They fixed those three and wrote it all down.

So a lock is not one decision. Both of these were picked after they shipped, and the best evidence that a project takes its lock seriously is a changelog that says how.

## What a lock costs

There is a good case against all this. Most of what a coding agent gets wrong is a mistake and not an attack, and AgentBrakes says plainly that mistakes are what its guard is for. A sentence in an instruction file stops most mistakes. Every lock on top of that sentence also slows down the person. A rule that is wrong now needs someone with the key to come and change it, and an agent that has found a real reason to cross a boundary can only stop and ask.

AEL answers part of this. Its failed check prints the decision behind the rule and tells the agent when to escalate, so stopping to ask is at least a designed step. Whether a team keeps paying that cost after the tenth interruption is something a README can't show.

## Then I read my own rule again

AEL's README is also frank about itself. On one machine, accepting a change to the spec is a flag on a command, and an agent with a shell can pass that flag. The lock that counts, it says, is a strict check in CI and named owners on the spec folder. About a rule tied to no code it says, "An invariant with no `verified_by` binding is a sentence."

That line sent me to my own site. Every drawing there is checked by an audit, and the audit's limits live in one small file. The rule guarding that file reads, in the instructions my agents follow, that the audit is never loosened to pass and the file changes only with a reason in the commit message. There is a second layer. A self-test plants broken drawings and fails if the audit stops catching them. But the first layer is a sentence.

So I went through the file's history. It has changed three times. Twice the change was made by an agent, and both times the commit message gives a reason. The rule held.

It held because the agents kept their word, and I found that out by reading the messages afterwards. The repository has no file naming owners for it. By AEL's own measure my answer sheet is in the back of the book, with a polite note asking the learner not to look.

## What I can't settle from here

I haven't installed or run any of this week's seven, so none of these locks has been tried here. And moving the sheet to the exam hall has a weak point of its own. AEL has the agent draft the spec and a person accept it. If I accept a spec I haven't read closely, the key has only moved to someone who isn't looking. I care more about understanding a thing than approving it, and I don't yet know how much a person can honestly review in a day. That part stays open.

The seven write-ups are on the radar, one for each day it ran: [Skill Transplant](/radar/2026-12-07-skill-transplant/), [relock](/radar/2026-12-08-relock/), [Garmr](/radar/2026-12-09-garmr/), [AgentBrakes](/radar/2026-12-10-agentbrakes/), [LeanHardware](/radar/2026-12-11-leanhardware/), [Figure Police](/radar/2026-12-12-figure-police/) and [AEL](/radar/2026-12-13-ael/).

The answers at the back of a maths book are still a good idea, and most nights they are all a learner needs. For the few pages where a wrong answer is expensive, this week's tools all put the sheet in someone else's hands. The question they leave me with is whether that someone is reading it.
