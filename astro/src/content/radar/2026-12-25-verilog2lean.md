---
# Written by scripts/radar/sync.mjs from its source note: change the note, not this file.
title: "verilog2lean: taste it all, not a spoonful"
summary: "verilog2lean turns a Verilog design into a model that a proof checker can judge, so a claim covers every input rather than the ones a test happened to try."
date: "2026-12-25"
day: "2026-12-25"
kind: "main"
category: "hardware-and-eda"
tags: ["eda","rtl","verification"]
repo: "ANRGUSC/verilog2lean"
verdict: "study"
figure: "2026-12-25-verilog2lean"
---

A cook can taste one spoonful and know the whole pot of soup. That works because soup is stirred, so every spoonful is like every other. A chip design is not stirred. It can behave well for a million inputs and badly for one, and the bad one may be a corner that nobody thought to try.

A normal test is a spoonful. You pick inputs, run the design and compare the answers. [verilog2lean](https://github.com/ANRGUSC/verilog2lean) takes the other road. It turns a design written in Verilog, a language for describing circuits, into a model that a proof checker can reason about. A claim then has to hold for every input, or it is not accepted.

## From circuit to claim

The first step uses Yosys, an open tool that turns Verilog into plain gates and registers. That list of gates is called a netlist. A script writes it out in Lean, a proof assistant, which is a program that checks every step of a mathematical argument. A second command then looks for facts worth proving.

Nobody has to type those facts in. The tool runs the circuit on random inputs and proposes statements that no run has broken. Then it asks a solver for a case where all of them hold now and one fails in the next clock cycle. Whatever breaks is thrown away, and the loop repeats until the rest holds up.

The solver is not taken at its word. It writes out its reasoning, and Lean replays that reasoning against clauses it derives from the circuit itself. A mistake in the solver makes the proof fail rather than pass.

## What comes back

The project's example is a first-in, first-out queue, the small buffer that sits between two parts of a chip. The tool reports that the fill count never exceeds eight, and that between resets no word is lost, repeated or reordered, for any number of cycles. The project's documents add the catch themselves. None of this says a word ever comes out.

When you write an assertion, a line that states what must be true, and it is false, the tool looks for a run that breaks it. Lean checks that run, and a separate simulator replays it on your original source. An assertion that is neither proved nor broken stays marked open.

## Where the trust still sits

The step from your source to the netlist is not proved. Yosys and the Python import are trusted, so a proof speaks about the model and not about the text you wrote. The authors compare models against simulators on public designs and report the disagreements they found and fixed.

The sharper limit is this one. A discovered fact says what the design does, not what it should do. If the design has a bug, the facts describe the bug faithfully. Intent still has to come from a person who writes it down.

The published numbers are modest in a useful way. In one held-out group of designs, meaning designs kept unread while the tool was built, it found an invariant (a fact that holds in every cycle) or proved an assertion for about half of the designs that hold state in registers. The queue example did not carry over to unseen designs. One table of results was withdrawn after the tool was found to misread a common reset assumption. The repository is eight days old with 6 stars, and stars measure attention and not quality. Nothing here was installed or run.

## Where I stand

Correctness is the foundation for me, and I would rather be told a claim is open than be handed a pass that only sampled it. I like that the solver's answer is replayed by a small checker, and that a broken assertion arrives with a run I can look at. I don't accept a black box, so the trusted import is the part I would want to understand first.

What I can't tell from the page is whether it finds the facts that matter on a block of real size. A person who wants to know would take one small block with a known planted bug, run both commands, and read which facts change.

Verdict: study.

## Also on the radar

- [hahnyuan/MetaEDA-Bench](https://github.com/hahnyuan/MetaEDA-Bench), agents write chip design tools and separate tools grade them. Study.
- [gchen19/MandalaThread](https://github.com/gchen19/MandalaThread), says why a chip flow run failed, using plain rules. Study.
- [zhanghongce/verilog-diff](https://github.com/zhanghongce/verilog-diff), where three open tools read Verilog differently. Study.
- [Vivek0712/proof-chip](https://github.com/Vivek0712/proof-chip), a model-written processor with proofs and stated gaps. Study.
- [dz3ai/verif-template](https://github.com/dz3ai/verif-template), a verification starter that plants bugs in its own example. Study.
- [lamda-bbo/Agentic-EDA](https://github.com/lamda-bbo/Agentic-EDA), agents writing a placing and wiring tool. Watch.
