---
# Written by scripts/radar/sync.mjs from its source note: change the note, not this file.
title: "Tesseract: an open NPU with a simulator for a judge"
summary: "Tesseract is an open LLM inference NPU on an FPGA, and every layer of it, from the RTL to the card, is checked bit for bit against one simulator."
date: "2026-12-05"
day: "2026-12-05"
kind: "main"
category: "ai-and-agents"
tags: ["inference","rtl","verification","riscv","performance"]
repo: "jwkim04/tesseract-npu"
verdict: "study"
figure: "2026-12-05-tesseract-npu"
---

Who gets the final word on whether a chip computed the right answer? In Tesseract it is a piece of C code, and everything else in the project, the hardware included, has to agree with it bit for bit.

## An NPU you can read from the gates up

[Tesseract](https://github.com/jwkim04/tesseract-npu) is an open-source NPU for running language models. An NPU is a chip, or here a design loaded onto one, built for the matrix maths of a neural network rather than for general code. The core is written in SystemVerilog, the language chip designers use to describe logic. It has four matrix units of 128 multiply lanes each, one per memory channel, a 4 MiB scratchpad, and a small RISC-V processor that runs the firmware and hands every unit its work.

It runs on an AMD Alveo U200, an FPGA card, a chip whose logic can be rewired after it is made. Above the hardware sit a C++ firmware kit, a backend for llama.cpp and one for PyTorch. A model that llama.cpp already runs loads as shipped. The parts the card supports go to the card, and the rest stay on the CPU.

The design is built around one fact of decoding. Each new token reads every weight once, so the memory stream sets the pace, not the clock. On the card, Gemma 4 26B-A4B decodes at about 15 tokens a second and Qwen3.8 27B at about 2.

## One simulator as the judge

The hard part of any chip is knowing it is right, and Tesseract writes its answer down as a chain. The CPU path of llama.cpp checks a C simulator, and the simulator checks the RTL, the firmware and the card. Each RTL block is tested with cocotb and Verilator against shared C reference functions. The control core is Ibex, an open RISC-V core, run in lockstep with the simulator's model of it, and that model is checked against Spike, the reference RISC-V simulator. Mutation campaigns plant bugs to see that the tests catch them. Even the documents are ranked. When they disagree, the spec wins, then the simulator, then the design notes.

It works like the calibration chain in a measurement lab. A workshop scale is checked against a better scale, that one against a better one still, all the way up to the national standard. A reading is worth something because that chain is written down. Here the simulator is the national standard and the FPGA card is the workshop scale.

Bit-for-bit agreement with the CPU is not possible, because the card adds its numbers in a different order. So the whole-model check first measures how far the CPU's own output moves when its input is nudged by the smallest possible step. The card may drift at most three times that.

## Trying it without a card

`./quickstart.sh` builds everything on Linux, boots the firmware on the simulator, downloads a 0.7 GB Qwen2.5 model, runs it and writes a profile of one decoded token. No FPGA is needed for that. The card itself needs Vivado, XRT and a U200.

## Where it stops

Weights and cache must fit the card's 32 GiB. The KV cache is 8-bit only, several attention variants fall back to the CPU, and the host still samples every token. One process owns one card. A model that mixes expert layers with recurrent layers has not been run fully on the card.

The repo is six weeks old, from one author, with 26 stars and an Apache-2.0 licence. Its issue and release pages could not be read for this piece, so these limits come from its own documentation.

## Where I stand

This is my home ground. I trained as an ASIC designer, and correctness is where I start. Here correctness has one named judge, and I can follow the chain from the gates up to the tokens. It also matches a rule I hold, that a fact shown at more than one level has one source. In Tesseract that source is the simulator.

What reading cannot tell me is how much of the chain runs on every change. Which checks are in the default test run and which are opt-in? Would a bug planted in one multiply lane be caught by the block test, or only later by the model check? Those are the first things worth looking at, on the simulator, before any card.

Verdict: study.

## Also on the radar

- [ngocanhnckh/renderlint](https://github.com/ngocanhnckh/renderlint), a linter that opens built pages in a browser at many widths and reports text that overflows, low contrast and layouts that break. Study.
- [Aaryan1524/Visualize](https://github.com/Aaryan1524/Visualize), an agent skill for explainer figures built on a tested model and reviewed before they ship. Watch.
- [heavyball-research/flywheel-tpu](https://github.com/heavyball-research/flywheel-tpu), attention and expert kernels for TPU behind the flash-attn interface. Watch.
- [opensetlabs/openset-llm](https://github.com/opensetlabs/openset-llm), one 27B model on a plain CPU in 8 GB of RAM. Watch.
- [zellige-ai/basinkv](https://github.com/zellige-ai/basinkv), KV cache offload to RAM and NVMe for llama.cpp, SGLang and vLLM. Watch.
- [paoloanzn/ane-native](https://github.com/paoloanzn/ane-native), a C library for the Apple Neural Engine without Core ML. Watch.
- [ManuelFontRodriguez/molde](https://github.com/ManuelFontRodriguez/molde), a static site generator that publishes only when its checks pass. Watch.
