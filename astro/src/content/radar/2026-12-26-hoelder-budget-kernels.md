---
# Written by scripts/radar/sync.mjs from its source note: change the note, not this file.
title: "Same question, same bits: sums that ignore their order"
summary: "Hölder-budget kernels keep every partial sum small enough to be exact, so a language model returns the same bits however its requests are batched."
date: "2026-12-26"
day: "2026-12-26"
kind: "main"
category: "ai-and-agents"
tags: ["inference","gpu","performance"]
repo: "Leejinhoe/hoelder-budget-kernels"
verdict: "study"
figure: "2026-12-26-hoelder-budget-kernels"
---

Two shopkeepers count the same jar of coins. The first counts in whole pennies, so it makes no difference which coin she picks up first. The second writes down only the first three digits of her running total. Small coins added late vanish into the rounding, and two counts of one jar can disagree.

A graphics card adds the second way. Its usual number format, called 32-bit floating point, keeps a fixed number of digits, so every addition may round. Change the order of the additions and the last bits can change. A model server changes that order all the time, because it groups your request with whatever else arrived at the same moment.

[Hölder-budget kernels](https://github.com/Leejinhoe/hoelder-budget-kernels) is research code that sets out to make a language model count like the first shopkeeper. A kernel is a small program that runs on the graphics card. These ones return the same bits for any batch, input length and card the author tested.

## How much the usual way drifts

The author's own logs show the size of the thing. A Qwen3 model with 1.7 billion parameters ran on one card, once with requests grouped in fours and once alone, using ordinary PyTorch operations. About 87 in every 100 output scores came out different. The most likely next word changed at 113 of 8,192 positions.

Running the very same group twice gave the very same bits. So nothing here is random. The answer depends on the company your request keeps.

## A budget for every sum

The number format has one useful property. It holds every whole number exactly up to 16,777,216, which is 2 to the power of 24. If all the values are whole numbers, and no running total ever passes that line, then no addition rounds at all. Order stops mattering.

So before each matrix multiply, the kernels scale the input values onto a grid of whole numbers. The grid is chosen with Hölder's inequality, an old result that caps how large a sum of products can get from the sizes of the two lists going in. That cap is the budget. No partial sum can spend past it, whatever tile shape or processing order the card picks.

The rounding does not disappear. It moves to one place, the step onto the grid, which happens the same way every time. Long layers need a second trick. The kernel cuts each sum into groups and carries the overflow aside, much as you carry the tens when adding by hand.

## What it costs

The answers move slightly further from the full-precision model. The author measures this as KL divergence, a score for how far one set of odds has drifted from another. It rises from 0.00067 to 0.00094 on the smaller model, against the usual 16-bit format.

Speed costs something too. Inside vLLM, a popular model server, whole requests took between 1.02 and 1.21 times as long as the default on the two cards tested. vLLM also has its own mode that ignores batch size, and on one of those cards, with the smaller model, that mode was often faster.

The limits are plain on the page. One family of models, one size of attention head, inputs padded to fixed blocks, and a new card could break the assumptions. The licence allows reading, running and checking, and nothing else. The author also says generative AI helped write the kernel code. The repository is nine days old with no stars, and stars measure attention and not quality. Nothing here was installed or run.

## Where I stand

Correctness is the foundation for me, and I want to know what happens one level below the abstraction. Temperature zero sounds like a promise of the same answer. This work shows why it is not one, down at the order of additions.

What I like most is that the claim comes with its own exam. A script computes the outputs on your card, compares their fingerprints with the published ones, and fails if a single bit differs. That is a promise you can test without trusting the author.

What I can't tell is whether the bits hold on a card outside the ones listed, or whether the small drift matters for a real task. A person who wants to know would run the script on their own card, then score the same task both ways.

Verdict: study.

## Also on the radar

- [chi2liu/gguflash](https://github.com/chi2liu/gguflash), guesses ahead to run model files faster, and reports identical output. Study.
- [solomonriaz/llm-serving-scheduler](https://github.com/solomonriaz/llm-serving-scheduler), shortest request first, and who pays for it. Study.
- [sernote/kv-handbook](https://github.com/sernote/kv-handbook), an interactive guide to reusing a model server's memory. Study.
- [ShazMoghaddam/bezel-diagram](https://github.com/ShazMoghaddam/bezel-diagram), a repository diagram where each arrow quotes the code. Study.
- [qybaihe/grf](https://github.com/qybaihe/grf), draws flowcharts and checks them for overlaps. Study.
- [merfolk-js/mermaid-kit](https://github.com/merfolk-js/mermaid-kit), text diagrams as captioned figures on an Astro site. Watch.
