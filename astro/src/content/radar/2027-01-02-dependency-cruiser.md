---
# Written by scripts/radar/sync.mjs from its source note: change the note, not this file.
title: "dependency-cruiser: which file may use which"
summary: "An AI helper can link parts of a program that should stay apart, and it still runs. This checker catches that with rules you write."
date: "2027-01-02"
day: "2027-01-02"
kind: "main"
category: "software-engineering"
tags: ["agents","code","tooling"]
repo: "sverweij/dependency-cruiser"
verdict: "use"
figure: "2027-01-02-dependency-cruiser"
---

You asked an AI to add a "preview basket" button to your shop, and it works. What you did not see is one new line near the top of a file. The real basket now borrows a list of made-up prices that was only meant for practice. Nothing crashes, and one day a customer could be shown a price somebody invented for a test.

The AI here is an agent, which means a chat model that has been allowed to open your files and change them by itself. The trouble is that it can make one part of a program use a part it should never touch, and a program that still runs gives you no hint. [dependency-cruiser](https://github.com/sverweij/dependency-cruiser) is a free tool for JavaScript and TypeScript, two languages widely used to build websites, that checks which parts use which against rules you wrote and names each place that breaks one.

## A map of who borrows from whom

When one file borrows something from another, the line that asks for it is called an import. Draw each file as a dot and each import as an arrow and you have a dependency graph, which is a map of who relies on whom. The tool draws that map by reading your code, without running your program.

Then you write a small rules file, saying that files in one place must not point at files in another. The tool is open source, which means anyone can read how it works, and it has been looked after for about ten years.

Plumbing in a house runs on the same idea. A plumber can join almost any two pipes and water will flow. Building rules still say that a waste pipe must never feed the drinking tap, so an inspector walks the house with that list and checks each joint. Your files are the rooms, the imports are the pipes and your rules file is the inspector's list.

## One rule, one bad line

Say your project has a folder called src for the real shop and a folder called test for practice things. This rule says that nothing outside test may import anything inside it. Here "from" is the file doing the asking and "to" is the file asked for. The mark ^test means a location that starts with test, and "pathNot" means one that does not.

```
{ "name": "not-to-test", "severity": "error",
  "from": { "pathNot": "^test" },
  "to": { "path": "^test" } }
```

At "error" a break makes the check fail, while the milder "warn" only prints a note. Now the agent adds a line to src/basket.js that pulls in test/fake-prices.js. You run the check by typing npx depcruise src, and it answers with something like this, where the arrow means "imports".

```
error not-to-test: src/basket.js → test/fake-prices.js
```

The agent can be told to run that same line after every change, read the complaint and fix it. No AI does the checking, so the same files and rules give the same answer.

An old project may already break its own rules. The tool can save those breaks into a list called a baseline and then complain only about new ones.

## What it misses

These limits come from reading its manual and its code.

- The tool can write a first rules file for you. In it, two files that each rely on the other, a knot that makes changes hard, earn only a warning. The check passes even though the knot is there.
- Some code picks which file to load only while your program is running, perhaps after a visitor chooses a language. The checker never runs your program, so it cannot know which file that will be.
- Astro, another tool for building websites, has its own kind of page file. That kind is not on the list of files this checker supports, so imports written inside those pages may go unchecked.
- It says nothing about whether the code does the right thing.

## Where I stand

My first reaction is relief that a rule like "practice things stay out of the shop" can stop being a note the agent may or may not have read, and become something that answers back. A small program that checks the agent beats a longer note asking it to behave, in my book.

Before trusting it, I would ask who can edit the rules. An agent that can change your files can change the rules, or add its new mistake to the baseline, and the check will then pass. I would read every change to those two files myself. The tool's first rules file is written in JavaScript, and your computer runs whatever is in it. So read a rules file before using one from a stranger, and have the tool itself reviewed for safety. I don't yet know whether a few folder rules can keep a growing project tidy.

About 7,600 people have starred it, a kind of bookmark, on GitHub, the site where its code is shared. That shows it has been noticed, not that it suits your code. I have only read it, never installed or run it.

Verdict: use, if your rules for a JavaScript or TypeScript project fit in a few lines. The thing to remember is that a check only holds an agent if the agent cannot quietly rewrite what it checks.
