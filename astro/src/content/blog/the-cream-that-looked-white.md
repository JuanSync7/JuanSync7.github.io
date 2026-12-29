---
title: "The cream that looked white"
excerpt: "Every word on my screen had been measured against my own cream and had passed, and the cream still looked pure white."
category: thoughts
date: 2026-12-28
cover: scene-2026-12-28-the-cream-that-looked-white
readTime: "5 min"
tags: ["Design", "Colour", "Accessibility"]
---

The terminal on my computer has a night version and a day version. A terminal is the plain window of text where programmers type commands, and I had an AI agent, a model that works by writing and running code, make a theme for mine. A theme is the set of colours a program wears. This one takes them from my website, dark for the night and cream for the day. When I switched to the day version, what I saw was pure white.

I don't like a pure white page. My whole site sits on cream for that reason, so I said it was wrong, and the agent and I set about fixing it. We changed the colours on a guess. That didn't settle it, so we changed them again.

What made it odd is that these colours had already been checked. Every one had come off my site, and every word in that window had been measured against its background to make sure I could read it.

## A rule from the living room

The colours follow a rule for decorating rooms. About 60 per cent of a room is walls, 30 per cent is furniture, and 10 per cent is cushions and lamps. On a screen the walls are the background, the furniture is the text, and the cushions are the accent, the one bright colour that tells you where to look. Mine are cream, charcoal and orange.

The rule says how much of each colour to use. Whether you can read the result is a second question, and it has a number. A contrast ratio compares a colour with its background and runs from 1, when the two are the same, to 21, for black on white. The web's accessibility standard asks for at least 4.5 for ordinary words, and 3 for things that only need to be seen, like a button.

There is a good case for trusting that number over an eye. An eye changes with the screen, the brightness and the light in the room, and the number gives everybody the same answer. My theme was built on that trust. The agent wrote a small program, a script, that takes each colour from my site, measures it, and darkens any word that scores under 4.5 on the day version. Every word passed.

## Asking the terminal

A terminal can be asked what background it is drawing. You send it a short code, and it sends back the colour. In all the rounds of guessing, that was the one thing we hadn't done.

It sent back the cream. It was the same cream that sits behind the code on my site, and it had been there all along, through every round of guessing. Knowing that didn't change what I saw.

## The card and the wall

If you have ever painted a room from a paint card, you may know what comes next. The card is a few centimetres wide, and you judge it against whatever is around it. On my site that cream only ever fills a small box around a piece of code. The page around the box is a slightly darker cream, and next to that the box looks like a light, warm paper. In the terminal it was all four walls, with nothing beside it to look warm against. The rule about 60, 30 and 10 counts how much of the room a colour covers, and says nothing about how the colour looks once it covers that much.

So the agent put a few papers up side by side in the terminal itself, and I looked at them there. The cream from the code boxes read as white. So did the cream of my site's own pages. I think that one gets away with it on the site because it is never alone there. My pages are drawn as a notepad, with a darker strip down the left edge where the holes are punched, and the strip gives the eye something to compare. The colour of the strip was up there too, and it read as paper. I typed back "yes strip".

| Paper | Contrast of the main text on it | What I saw when it filled the terminal |
|---|---|---|
| Code box cream | 10.8 | white |
| Page cream | 10.0 | white |
| Punched strip | 9.2 | paper |

By the numbers I had picked the worst of the three.

## What the new paper did

Changing the paper broke another colour. The theme has a second accent, a blue. I had asked for it by describing it, "something blue-ish with a very little purple", and I guessed it would sit straight across the colour wheel from my orange. What sits there is a sky blue with no purple in it, so the agent kept going round the wheel until it reached the one I had described.

On the code box cream that blue scored 5.0. On the strip it drops to 4.3, under the 4.5 a word needs. The script caught it, because it measures every word again whenever the paper changes, and it darkened the blue to 4.55.

The script didn't catch the cursor. That only came out when the numbers were run again for this post. The cursor is the small block that marks where you're typing, and it is my orange. It isn't a word, so the script never measured it. On the code box cream it scored 3.4, and on the strip it scored 2.9, just under the 3 it needs.

The cursor is in the script now, and a touch darker. I don't know how to add the other thing. The theme can now report which background the terminal is drawing, but no check I have can say whether a cream looks like cream. All I know to do is put a colour up at the size it will be used, in the place it will be used, and look. That is one pair of eyes, on one screen, on one day.

If you want to try this on your own colours, there is a tool that builds a palette [in the lab on this site](/lab/palette/), and [The 60/30/10 palette, measured](/library/the-60-30-10-palette-measured/) goes through the method step by step.

You can see the paper I picked, too. If you're reading this on a wide screen in the day version of my site, it's the narrow strip down the left edge, the one with the holes. Behind my terminal it's the whole wall.
