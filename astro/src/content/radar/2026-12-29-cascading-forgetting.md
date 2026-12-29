---
# Written by scripts/radar/sync.mjs from its source note: change the note, not this file.
title: "cascading-forgetting: where the gap sits"
summary: "An agent deletes a forged source but keeps what it decided from it. This study asks which missing links between memories let that happen."
date: "2026-12-29"
day: "2026-12-29"
kind: "main"
category: "writing-and-knowledge"
tags: ["agents","knowledge"]
repo: "IIshikiII/cascading-forgetting"
verdict: "study"
figure: "2026-12-29-cascading-forgetting"
---

A mill finds that one sack of flour was bad. Pulling the sack from the store is easy. The harder job is the cake that used a cream that used that flour. The mill can only chase it if somebody wrote down what went into what.

[cascading-forgetting](https://github.com/IIshikiII/cascading-forgetting) asks the same thing about an agent's memory. An agent keeps records between tasks. A forged file gets summed up in a note, and the note later supports a decision, such as approving a payment. Delete the file and the note and the approval are still there, waiting to be read back.

## Forgetting means following the links

The fix is to keep a provenance link, which is a note that one record was made from another. To forget a source, the system removes it and everything that can be reached from it along those links. The project calls this cascading forgetting.

Real systems do not record every link. So the study asks a sharper question than how many links are missing. It asks where they are missing. It compares three ways of cleaning up.

- **Search only.** Find records that look connected to the bad source and remove them.
- **Search and follow from the source.** Also walk the links that start at the bad file.
- **Search and follow from every match.** Also walk the links that start at anything the search found.

## Same number of gaps, different result

The main test built 20,160 made-up histories, each with 40 links, and hid 10 of them. In one setting the 10 were picked at random. In the other they were all the links leading into five summaries. The score is how often the agent's next prompt still held the false information, or a live decision built on it.

| Clean-up | 10 random links missing | All inputs of five summaries missing |
| --- | ---: | ---: |
| Search only | 32.57% | 32.57% |
| Follow from the source | 17.69% | 22.10% |
| Follow from every match | 13.38% | 0.00% |

Both settings lose the same number of links. Moving them made one method worse and the other better. A second run on 9,600 fresh histories gave nearly the same figures. A separate recount of the count tables in the repository agrees with all of them.

## Why the zero is less than it looks

The zero is real, and the author says plainly that it follows from the setup. Every missing link pointed into a summary. The search could find each affected summary from its wording, and the links going out of it were still there. Starting again from the summary reached the decision.

Move the gap one step further down and that rescue can fail. The demo has a case where one link deeper in the chain is lost, search does not find the record past it, and the approval survives.

Reaching further also has a price. Removing more can take true facts with it. In the grouped setting the permitted answer was still visible in 97.39% of histories after search only and 96.79% after following every match. The author also tried real models on a smaller set, and notes that what reaches a prompt does not by itself decide what a model then does.

## Where I stand

I think anything an agent writes down should name what it was made from. Work that can't be traced can't be trusted, and it also can't be taken back. This study shows the second half well. A summary with no list of inputs is a place where a correction stops.

What it changes for me is what to count. A share of records that carry a source sounds like a health score. Here two memories with the same share behaved very differently. So the question I would check is which kind of write drops its sources. Summaries are the likely place, since they blend many inputs into one, and a missed link there cuts off everything downstream.

The limits are large. The histories are synthetic and written in Russian, the search rules fit the fields the generator writes, and it is one author's study from a few commits on a single day, with no stars. The bundled count tables are public, but the full data sits behind a preview link that has to be shared separately. I have not installed or run it, and its code needs a security review before use. Stars would measure attention anyway, not whether the result holds on a real memory.
