---
# Written by scripts/radar/sync.mjs from its source note: change the note, not this file.
title: "Figure Police: check a figure at the size it prints"
summary: "Figure Police shrinks a figure to the column it will be printed in and runs twelve fixed checks on it, from label size to how the colours survive a grey printer."
date: "2026-12-12"
day: "2026-12-12"
kind: "main"
category: "frontend-and-design"
tags: ["frontend","design","tooling"]
repo: "himanshu5trpth/figure-police"
verdict: "study"
figure: "2026-12-12-figure-police"
---

Figure Police gives every figure one of four grades. The best is Press-Ready, and the worst is Crime Scene on Paper. Its own demo figure, a bar chart that looks fine on a wide screen, gets the worst one, with a score of 1 out of 100. Nothing in the chart was changed to earn that. [Figure Police](https://github.com/himanshu5trpth/figure-police) only shrank it to the 85 mm column a two-column paper would print it in, and then looked again.

## The size a figure is really seen at

A plot is usually made on a big screen and read somewhere much smaller. The tool's first job is to do that shrinking with arithmetic. An 85 mm column is about 241 points wide. The demo figure is drawn 600 units wide, so every unit becomes 0.4 of a point, and a label set at 12 units prints at 4.8 points. For that column the rule fails anything under 6 points and warns under 7.

A mixing engineer does the same thing with a song. The mix is made on studio monitors that flatter everything, so before it goes out they play it through a cheap car speaker, because that is where most people will hear it. The studio monitor here is the full-screen notebook. The car speaker is the narrow column and the grey office printer, and Figure Police is the habit of walking out to the car every time.

## Twelve checks with no model in them

The tool reads an SVG, a PNG or a Matplotlib script into one common form, then runs twelve fixed rules on it. None of them asks a model for an opinion.

| What is asked | The rules behind it |
|---|---|
| Can it be read at print size? | label size, clipping at the edge, overlapping labels, effective DPI |
| Do the colours survive? | contrast, grayscale separation, colour-blind collisions, rainbow colormaps |
| Is the chart honest? | a bar chart's zero baseline, matching y-limits across panels, axis labels with units |
| Is anything covered? | a legend sitting on the data |

Each rule answers pass, fail, warning, not run or unknown, and gives its evidence and a fix. On the demo chart the red and green bars sit 7.1 lightness units apart once printed in grey, under the limit of 10, so a black-and-white printer would show nearly one shade. A Matplotlib script is read through its syntax tree and is only run when the user passes a flag for it, which is a careful default for a file someone else wrote.

Two more outputs come with the report. One is a contact sheet of four panels. It shows the figure at true width beside a millimetre ruler, then in grey, then as a red-green colour-blind reader sees it, then with its text boxes drawn. The other is a style patch, a block of settings to paste back into the plotting script. Before it offers a patch for an SVG, the tool compares a signature of the plotted data before and after, so a patch that moved a bar would be caught.

## What a careful reader should know

The core needs only the Python standard library, and the repository has 10 unit tests and a CI file. It is also one commit from one author at version 0.1.0. It has 6 stars, which measure attention and here say there has been little. The width of a label is estimated as its character count times its font size times 0.56, with no font metrics, so the overlap and clipping rules are approximations. The worked example in the docs and the recorded demo run disagree on the grayscale number for the same chart, 3.2 against 7.1. The venues are paper columns, so a web page is not among them. It installs as a skill for coding agents, with the runtime copied three times in the repository, and any skill needs a security review before it is used.

## Where I stand

Anything that can become a deterministic check should be one, so that it is a reflex and not something to remember. Figure Police does that for a kind of mistake people usually catch by squinting at a proof. I also hold that design needs taste, which a model lacks for now, and the tool seems to agree. Its rules stop at what can be measured, and the contact sheet leaves the rest to a person's eye.

Where I'm not sure is the score. The penalties are summed, and a failed label-size rule costs 16 points. So a figure whose labels can't be read, with nothing else wrong, still scores 84 and is graded Minor Galley Edits. Would I gate on the number, or on any single fail? And does the idea carry over from an 85 mm column to a phone screen, which is the narrow column of the web?

Verdict: study.

## Also on the radar

- [Felix140/tritone](https://github.com/Felix140/tritone), a few lines of text turned into an animated isometric diagram, written out as one self-playing SVG with no script. Study.
- [Alezander9/3D-to-SVG](https://github.com/Alezander9/3D-to-SVG), an animated 3D mesh turned into a looping SVG by culling and sorting faces ahead of time. Study.
- [merveenoyan/specbench](https://github.com/merveenoyan/specbench), a benchmark that finds the fastest speculative decoding settings in llama.cpp on your own hardware and verifies what was loaded. Study.
- [its-brilliant/tla-diagram](https://github.com/its-brilliant/tla-diagram), a state diagram projected from a model-checked TLA+ spec, so the drawing cannot drift from the spec. Watch.
- [redveil-industry/modelsieve](https://github.com/redveil-industry/modelsieve), a scanner that parses a model file for attacks without loading it, and says what it did not check. Watch.
- [flufy3d/TritFabric](https://github.com/flufy3d/TritFabric), a ternary 35B model run on a used FPGA card and an old PC, with speed figures that are the author's own. Watch.
- [HumanHarness/MOGA](https://github.com/HumanHarness/MOGA), a motion graphics app that keeps each piece of feedback as a test and turns it into a lint rule. Watch.
