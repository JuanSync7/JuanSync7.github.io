---
# Written by scripts/radar/sync.mjs from its source note: change the note, not this file.
title: "LeanHardware: ask first, then prove the RTL"
summary: "LeanHardware asks the designer what an unclear hardware spec means before any RTL is written, then makes the generated RTL prove it does that in Lean."
date: "2026-12-11"
day: "2026-12-11"
kind: "main"
category: "hardware-and-eda"
tags: ["eda","rtl","verification"]
repo: "hkust-zhiyao/LeanHardware"
verdict: "study"
figure: "2026-12-11-leanhardware"
---

The bug was one line. When a load faulted on a small RISC-V CPU, the core still reported the register the load would have written, although its spec says that number must be zero on a fault. The independent Python model the CPU was simulated against had made the same mistake, so the two agreed with each other. What found it was a proof. Closing the Lean 4 proof that ties the actual circuit to its model exposed that output, and the fix went into both the RTL and the Python model. The CPU is the case study of [LeanHardware](https://github.com/hkust-zhiyao/LeanHardware), a research method from HKUST and Microsoft Research for what its authors call vibe hardware development, where a model writes the RTL. Its answer is to ask before the RTL exists, and to prove after.

## A spec that admits two readings

The authors' smallest example is a counter whose spec says it has an enable and a clear, but not which wins when both are high. A model asked to write it has to pick one, and nothing makes it say which. LeanHardware's first stage turns the prose into clauses and candidate readings, then searches small finite models for places where the readings disagree, contradict each other or leave behaviour open. Each finding becomes a concrete case and a question for the designer.

An eye test works the same way. The optometrist does not ask you to describe how blurry the letters are. They flip between two lenses and ask "one, or two?", and a choice between two things you can see is easy where a description is not. Here the two lenses are two runs of the counter, one that holds and one that clears, and the designer only says which is right. Each answer goes into a revised spec and an executable Lean model, and that frozen pair is the contract.

## From the answer to a proof

The second stage writes the RTL, or corrects it, and imports the real circuit through Yosys into Lean. An agent then writes refinement proofs, which show that every step the circuit takes is a step the frozen spec allows. The Lean kernel replays those proofs against a fixed target. The README is firm that a relation the model picked for itself cannot be what accepts a design.

The CPU case shows how far that reaches today.

| The RISC-V case study | |
|---|---|
| RTL | 999 lines of SystemVerilog, five pipeline stages |
| Instructions | 38, no branches, CSRs or caches |
| Data memory | 1 KiB, kept as real memory in the proof |
| Simulation against the Python model | 14,381 clock edges, 583 retired instructions |
| Planted bugs caught by simulation | 5 of 5 |
| Model checking with ABC's PDR | no answer in 60 s |

Simulation covers the runs it made, and the model checker gave no answer in its time. Only the proof covers every input. The repository also ships 329 clarified designs from four public RTL benchmarks, with corrected testbenches where the originals were wrong.

## What the proof rests on

The authors list what the proof trusts. That is the way Yosys lowers SystemVerilog, their own Python importer, the Lean kernel and its standard axioms. So a proof is about the circuit as Yosys reads it, and trusts that reading. They also say plainly that the "designer" who answers the questions is an agent by default, and that there is no screen yet for a person to answer them. The public repository is five commits from one account over four days, with no licence file, so reuse rights are unclear.

## Where I stand

I'd define the contract before the implementation, every time, because if the interface is wrong the quality of the code behind it does not matter. LeanHardware puts that rule in front of a model that writes RTL, and then holds the model to it with a proof. Correctness comes first for me, and here a proof caught what simulation against a model with the same mistake could not.

What I can't tell from the repository is the cost. A five-stage CPU without branches is a long way from a block with caches and interrupts. Would the first stage alone, the questions about a spec, earn its place in an ordinary spec review, even where no proof follows?

Verdict: study.

## Also on the radar

- [Keio-CSG/tsumiki](https://github.com/Keio-CSG/tsumiki), local open-weight models that place analog layout through a small API, signed off by a separate DRC, LVS and simulation check. Study.
- [lihhf666-rgb/open-verilog-ip-skills](https://github.com/lihhf666-rgb/open-verilog-ip-skills), agent skills for FPGA RTL with Verilator and simulator runs as gates. Study.
- [krisselberg/DualSize](https://github.com/krisselberg/DualSize), gate sizing and buffering after placement on one consumer GPU. Watch.
- [lukad/weft](https://github.com/lukad/weft), a waveform viewer for VCD, FST and GHW that opens GTKWave save files. Watch.
- [wsunskyr/analog-copilot](https://github.com/wsunskyr/analog-copilot), a local MCP server around Cadence Virtuoso that moves its runs to a sandbox copy while a designer is editing the library. Watch.
- [embeddedci-com/pcb-router](https://github.com/embeddedci-com/pcb-router), a KiCad router where KiCad's own DRC decides which round of routing is kept. Watch.
