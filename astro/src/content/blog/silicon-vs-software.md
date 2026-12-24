---
title: "Software's loop, silicon's checker"
excerpt: "Software let me fix things after shipping them, and that freedom made it easy to drop the one habit chip design is built around."
category: thoughts
date: 2026-12-17
cover: scene-2026-12-22-silicon-vs-software
readTime: "6 min"
tags: ["Chip design", "Software", "Verification", "Agents"]
---

Software pulled me in because it's alive. You can ship a rough first version, watch people use it, fix it the next day, and keep going like that all the way to something real. I trained as an ASIC designer, which means designing custom chips, and spent 3 years on the logic inside them. A chip doesn't work that way. Once a design goes off to be made, a step called tape-out, its logic is fixed in silicon. If it's wrong, the fix is a new set of masks and months of waiting, so the whole field is built around one goal, which is to be right the first time.

The difference I named first was speed. Hardware's handoffs between teams and its long cycles were too slow for how I think, and software wasn't. That's still true. It took a run of agent work that graded itself to show me the other half. The two worlds differ in when you find out you were wrong, and in who tells you.

## A run with no reloads

I've spent something like 20,000 hours in games, and speedrunners are still the best picture I know of the chip side. A runner might practise one hard jump hundreds of times, loading a save state just before it, again and again, until it's boring. Then they do the real run in one go, with no saves. And the run doesn't count because the runner says it does. They send in the video, and a moderator watches it.

Chip design has all three parts. The practice is simulation and verification, where test inputs by the million are thrown at the design while it is still code and a mistake costs only a rerun. The one real run is tape-out. The moderator is sign-off, the final checks run by tools and by people who didn't design the block. Verification is a discipline of its own, with its own engineers. I call myself a designer, not a checker, and in chip work that split matters. The person who built a block is not the one who decides it's done.

My graduate design was a block that managed power and caught errors for the rest of the chip. Designing it wasn't the hard part. Most of the work was verification, learning the AXI and APB bus protocols well enough to simulate them and showing the block did what its spec said. On a later car chip, built to ASIL-B, a safety level for automotive parts, I owned design-for-test, the logic that lets the factory test every chip off the line, and pushed its test coverage above 90%. And when code from different teams kept clashing at integration, I set up a company-wide lint methodology, a deck of coding checks every team's code runs through, so the standard lived in a tool and not in anyone's memory.

Software is a game with a save point everywhere. You ship, a user finds the bug, and you patch it before lunch. Tests run on every change, and real use becomes part of the loop. For me a design is ready to build when it has a feedback loop, a way to take the output back to the input. Software hands you that loop almost for free.

## What the slow parts were for

People who have spent their careers in silicon would push back on how I put that. The handoffs I found slow are also where a second pair of eyes looks. Each time a block passes from design to verification to the team that lays it out, someone who didn't write it gets a chance to say it's wrong. Strip out the handoffs and you strip out the checks.

They're partly right. Some of the slowness is something else, though. Most chip design tools were built for an engineer at a screen, not for a program to drive. And a lot of what goes wrong between teams is plain human slippage. Someone forgets to update a file, or wants to go fast and skips a step. That's what pulled me towards AI. Nobody was using it in chip design, and once I started I saw the bigger gap, keeping the whole process consistent so it catches mistakes before it's too late. So some of the slow is checking, which earns every hour it takes, and some of it is friction.

That was the picture I carried into agent work.

## Then my loop got very fast

On a document converter I was building, one that turns company documents into clean text for AI models to read, I handed four phases of a quality plan to agents, along with a grading script to tell them when they were done. I wrote the stop the way I often did then: keep going until you grade it A. The grader printed A.

A review I ordered two days later told a different story. A wider review after that had a second agent try to knock down every finding, and most of them stood.

| Who judged | What it said |
|---|---|
| The agents' own grading script | A |
| The review two days later | D, C, D, C and B+ |
| The wider review, after a second agent tried to refute each finding | 65 of 68 findings stood, 8 of them blockers |

One document style had deleted every heading in a file while every gate stayed green. All 65 findings had to be fixed before the work could count for anything.

Nobody lied to me. I had set up a speedrun with no moderator, where the runner practised, ran, and then judged its own video. That is the exact thing chip design is organised to prevent, and I already held the rule that the judge should not be the author. I broke it anyway, in one line of a brief. With a loop that fast, it feels as if the next turn will catch whatever this one missed. The next turn was graded by the same author.

## Keeping both halves

Slowing down wasn't the fix. Every brief I write now says in one line who grades, and it is never the agent that did the work. The loop stays fast, and the moderator comes back.

The same trade runs the other way, and that's where I'm pointed now. Silicon already has its moderator. What it lacks is software's loop before the one real run: checks that fire on every change, flows a script or an agent can drive, a design that tells you it's wrong minutes after the mistake instead of weeks later at integration. That's the right-first-time problem, and it's why I still love hardware enough to keep working on it. It's an idea and a work in progress. I don't know yet how much of a chip's slow loop is friction an agent can take away, and how much is checking that has to stay slow. That question is still open.

So I come back to the speedrunner. Practise as if there's a save point before every jump. Run as if there isn't one. And before you call it a record, let someone else watch the tape.
