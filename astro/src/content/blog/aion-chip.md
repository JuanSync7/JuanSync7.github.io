---
title: "The customer keeps the chip"
excerpt: "At a chip design company the customer leaves with the chip, so most of my job now is keeping what we learned while making it."
category: thoughts
date: 2026-12-17
cover: scene-2026-12-17-aion-chip
readTime: "6 min"
tags: ["Career", "Chip design", "AI", "RAG"]
featured: false
size: small
---

When a chip project ends at my company, the chip leaves. The design goes to the customer, the silicon carries their name, and what we keep is a project folder and whatever the engineers remember.

I joined on the graduate programme as an ASIC designer, which means I wrote the logic of application-specific chips in a hardware language called SystemVerilog, then proved it did what the spec said. I designed a block that manages a chip's power and catches its errors, built to an automotive safety standard. I set up the lint checks, automatic rules for how chip code is written, that every team now runs. I owned the test logic on an automotive chip and pushed its coverage above 90%.

My title now is Senior Design & AI Engineer. I moved toward AI because nobody around me was using it in chip design, and I wanted to learn the new tool. What kept me there was a gap I only saw once I'd started.

## Where the knowledge actually lives

A company like mine sells design as a service. We design and integrate chips for customers, and we consult. We don't own a product we can carry into a version two. So what we really sell is how we do the work, meaning the order of the steps, the checks, and the traps we've already fallen into on someone else's project.

Most of that lives in heads. One of our lead managers is excellent at taking everything in and handing the right piece back the moment you need it. But one person only has so many hours, and people move on every few years. When they go, what they knew goes with them.

The usual answer is a lessons-learned review at the end of a project, and it's a fair one. The whole team is there at once, and for years a short summary was all anyone would read. I think it now fails twice. It's a summary, and once agents read the record, the detail matters as much as the summary does. And it's hindsight. By the end, the mistake has been tidied into a story, and nobody writes down the full version of what went wrong with their name on it. That's fair on them.

The picture I keep coming back to is a pot of eel sauce. Some eel restaurants in Japan have kept one pot of tare, the sweet soy glaze, going for decades. Every eel is dipped in it, grilled and dipped again, and each one leaves a little of itself behind, so the sauce is made by the work rather than next to it. The story goes that when fire came, the owners carried the pot out first. The diner eats the eel. The shop keeps the pot.

The customer keeps the chip. I'm trying to build the pot.

## The pot is mostly plumbing

The bottom layer is getting a model into the company at all. A chip company is strict about its designs leaving the building, so before anyone could use Claude for real work, I wrote the security case and took it through engineering, IT and leadership. Then came the rollout of Claude Code, Anthropic's coding agent, to about a hundred engineers, on every shared engineering machine, with credentials kept out of reach and use logged per person. The cloud models got budgets that cut off a runaway job at night, when nobody is reading email. The first budget I set up missed almost all of a month's spend, because the models are billed under a different service name from the one I'd filtered on.

The middle layer is the company's documents, made searchable so a model answers from them instead of guessing. There's one shared base, and one for each customer project that only its own team can see.

The top layer is the one I care about most, and it's still an idea I'm working out. It treats a project as a map of tasks, each with an owner and a clear list of what goes in and comes out, so work hands over cleanly between teams and every result traces back to what the customer asked for. That's where the process can be caught as it happens. A checklist so long that engineers skip it can be cut into small checks an agent runs for them. A job pointed at a personal folder, which causes sync problems, can be stopped before it runs.

## Why I built one I didn't keep

Before the company's document search ran on a managed cloud service, I built my own. It took about five months, from cutting the files into pieces to a stage that re-sorts the results and a score that decides whether to answer at all. It isn't what the company runs. I built it to learn the whole system again from the ground up, so that when we picked a managed one, I'd know what we were buying. That understanding is the part I kept.

## Then I measured it

For a while, I compared these systems by impression. Then I set up proper measurement, a fixed set of questions with known answers and a score for whether the right documents came back in the right order. It overturned three things.

The re-sorting stage in my own build, whose whole job is to put the best result first, was making the order worse. It cut the standard ranking score by 39%. Then I found that 230 of the 1,271 documents in one of our collections, nearly a fifth, had been silently turned into blank pages on the way in, because the files were too big for the converter. A blank page can't be found, so a question about one gets a confident "that isn't documented". And a small sanity set, questions any working system should get right, was passing one in ten.

None of it was the model. A large language model is a probability machine, and its answers can only be as good as what it's handed. Once the measurement was in place and the fixes followed it, the same sanity set went from one in ten to eight.

## What nobody can sell us

I came to AI for the tool itself. The gap I found is underneath it. The agent that writes the logic or runs the checks is the part a company can buy. What no vendor ships is our input: the manuals, the notes on how to use a piece of past design, the record of what went wrong last time and why. That's the pot, and it's made by the work a little at a time, or not at all.

There's a part I haven't solved, and I'd rather say so. The pot only fills if people put the real version in, mistakes included, and nobody will if the record can be read as a performance review. My rule is that a captured mistake is the company's to reflect on, never held against the person. It's recorded anonymously, or the managers agree it was a failure of our process. But in a small team, a mistake on a named block points to a name anyway, and I don't yet know who should be allowed to look for the same mistake made twice. That one is still open.

So when a chip leaves now, I think about what stays. The customer takes the silicon, and they should. My job is the pot behind the counter, and making sure every project leaves a little of itself in it.
