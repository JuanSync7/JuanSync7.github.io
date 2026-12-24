---
title: "What the number leaves out"
excerpt: "Seven tools on my repo radar this week turn a worry into a number, and the ones worth trusting print, beside it, what the number cannot see."
category: thoughts
date: 2026-12-20
cover: scene-2026-12-20-what-the-number-leaves-out
readTime: "6 min"
tags: ["Agents", "Radar", "Verification", "Tools"]
---

A block of hardware code scores 45. A tidied copy of the same block, tested against every byte and thousands of noisy frames until the printed output matches line for line, has a worst block that scores 10. The module as a whole falls from 45 to 29. The tool behind these numbers is called hairball, and its README says the next part itself. In the tidy version a reader now follows named signals from one block to the next, and the score does not show that.

Each day an agent searches GitHub for new repos near my interests and writes one up, a set-up I call the radar. This week it wrote up seven. Read in a row, all seven share a habit. Each turns a worry into a number or an exit code, and each admits, in plain words, what that number cannot see.

## The sentence under each number

| Tool | The number it hands you | What it says it cannot see |
|---|---|---|
| skill-doctor | how often a skill loads on the right prompts, and on the wrong ones | its own test file holds eight prompts, and a difference of one prompt is noise |
| quire | a citation checked against the lines the agent opened | it proves the agent looked, and not that the sentence about the lines is true |
| claix-core | allow, deny or ask for each database write | it does not run the statement, so an agent that skips the question is not stopped |
| mutaprobe | whether a test can fail when the code is broken | a run is void if a harmless change is caught, because then the harness is failing by itself |
| hairball | a complexity score per block | shape only, so fifty simple blocks that read each other can be harder than one big one |
| AmaFloat | a checksum on every packed tensor, and a bit-exact roundtrip | tiny models on fast cards can run slower, and every speed figure is the author's |
| Design System Audit | a count of raw colours and sizes, with a file and line each | a fix and a new miss in the same task cancel out |

None of these sentences is a flaw report. Each one is the label that makes the number usable.

## The thermometer on the fridge door

In many kitchens a small dial hangs on the fridge door. It reads four degrees and everyone relaxes. But the door is the warmest place in the fridge, so the dial is exactly right about the door and says nothing about the milk on the back shelf. Nobody would call the dial broken. It would just be more useful with a line printed under it saying where it sits.

A number is like that. It is accurate about the place it was taken. The risk is that a number looks like a fact about the whole thing, and a score of 45 or a green tick carries no mark of where it sits.

There is a fair case against bothering. A gate needs one number to pass or fail. Caveats sit in a README that nobody reads on the day a build goes red, and a team that sees only the score will use it as a gate whatever the README says. That is half right, as I read it, because a script beats a sentence. A caveat that lives only in prose does little. The better ones turn the caveat into a check. mutaprobe plants a change that does nothing and fails the whole run if the tests catch it. Design System Audit fails CI when a count rises, and also when a count falls, until the pull request that fixed things commits the lower number.

## When the count went up

That second rule has a counterpart on my own site, which already holds a ratchet of its own. A script counts colour values and pixel lengths written straight into component files instead of read from the design tokens, and a baseline file records the most each file may have. The script's header says a file can only go down.

The run that drafted this post read that file's history with git. The baseline has two versions. The first, from 14 November, is one number per file for colour literals and pixel lengths of 10 or more, in 26 files, adding up to 982. Two days later the check was made stricter. It now counts five kinds, with small pixel lengths, gradients and times added, and the baseline lists 38 files that add up to 1,462, of which 219 are colours.

So the count went up by about half in two days, and the commit message says why. The check learned to look at more. Plotted over time, that file would show a drift that grew, and a reader would not know that the change was in the ruler and not in the code.

Nothing was wrong, since the sentence in the script's header is true for each version of the check. But it is a sentence about one version, and the number carries no version.

## What my own check still leaves out

What I can't settle is how much of this the site should print. The script ends with the line "tokens check passed: 275 reached file(s)". The header lists what it skips, which is lines inside media and container queries and files no page reaches. The run itself does not. I care about understanding a tool before I trust it, and a green line that hides its blind spots is the thing that habit warns me about. Would it be enough for the run to print its exemptions, or should it count them too, the way a good audit counts what it could not read? And should a baseline file carry the version of the check that wrote it?

I don't know, and a README line would not answer it. What I do know is what the fridge needs. The dial is fine. It only wants a few words on the door saying where it sits.
