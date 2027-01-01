---
title: "A painting that never ends"
excerpt: "An endless ink painting now scrolls on my site, and the hardest part of it was a man in a boat a few strokes tall."
category: thoughts
date: 2026-12-10
cover: scene-2026-12-27-a-painting-that-never-ends
readTime: "6 min"
tags: ["Design", "Agents", "Figures", "Taste"]
---

I asked the AI agent that builds my site a short question. Are we missing the shan-shui painting in the Lab?

The painting I meant is shan-shui-inf, a project by Lingdong Huang. It draws a Chinese ink landscape that scrolls sideways and never ends. Nothing in it is a stored picture. The mountains and the trees are worked out by code each time the page loads. I had written in my own notes that I really like it.

The Lab is a page on my site where each drawing is made by code from one starting number. Change the number and you get a different drawing of the same kind. I design chips by training and build AI systems now, and I don't write the site's code by hand. An agent writes it, and my part is to say what I want and to judge what comes back.

We were missing it. Over the next 5 days the agent and I built one. The first version was drawn in teal on a site that had already moved to orange, and it was, as I put it then, only just a mountain. I can't paint, and I was not going to write this code myself. All I had to steer with was my own eye.

## A scroll is never seen whole

A Chinese hand scroll is not hung on a wall. The viewer holds it, unrolls about an arm's width, looks, and rolls on to the next stretch. Nobody sees the whole painting at once.

The design went the same way. I never had the whole picture in my head, so I could not have written it down at the start. What I could do was look at the stretch in front of me and say what was wrong with it.

The first things I said were things to add. I asked for trees, ponds, rivers, boats, a fisherman, a bonsai and an old Chinese temple. They all arrived, and most of them arrived in the wrong place. The temples sat on the very top of the mountains like trophies, so I asked for them to be built into the mountainside. Lines ran down the mountain faces, and I had to ask what they were supposed to be. The agent drew 3 ways of shading side by side, and I picked the one where a few broken lines hug the ridge.

## Then the list turned round

After that I added less and removed more.

The agent had made things light up in orange when the pointer passed over them. I asked for that to go, because the sun is the only colour in the picture. It had drawn fish, and I asked for a faint shadow under the water with a ring spreading above it. It drew a curled cloud and then oval clouds, and I asked for plain strokes of different lengths, because those look like ink. A river ran from one mountain across to the next, which cannot happen.

Normally I argue for the opposite way of working, which is to decide everything before you build. In chip design a mistake found late can mean making the whole chip again, so you decide slowly and get it right the first time. Here a wrong guess cost me one message, so I kept guessing.

Cheap rounds have a cost of their own. A fix made in round two can be lost by round six, because the agent redraws freely. So I asked for every correction to be kept in one of three ways. Where code could hold it, the agent wrote code that cannot draw the fault at all, such as a river that is not able to leave its own mountain. Where a test could catch it, it wrote the test. Where only an eye can judge, it wrote the sentence down, such as "the sun is the only colour".

## A fault that was not about taste

One fault had nothing to do with my eye. The mountains all looked alike, and it was their height.

There are two kinds of randomness in a drawing like this. One is smooth, and people call it noise. It gives a brush line its wobble, and two points next to each other get nearly the same value. The other is a plain roll of the dice, where one roll tells you nothing about the next. The agent had taken each mountain's height from the smooth kind, so every mountain was about as tall as its neighbour.

I asked it to make sure the randomness was really random. Now dice decide what stands where and how big it is, and the smooth kind only bends the lines. A test makes 2,000 mountains and fails if their heights bunch together.

## One arm's width, and a man in it

The fisherman is a few strokes tall, and he took me 7 messages.

First he had no proper figure. Then his hat did not match his body. Then I asked for him to be simpler, and then to look more like ink. Then the hat was floating above his head. Then I said the earlier, more angular one had been better. Last, I said I did not want him bending, only softer shoulders. More than once the agent fixed what I had named and also changed something I had liked, and I had to ask for it back. He is now a robe, a head and a cone hat, and he sits straight.

The moon was my own doing. I asked for the day to turn into night as the scene scrolls, and for the moon to go through the crescents of its cycle. The agent built exactly that. The half moon came out as a straight-edged D, and I said it looked out of shape. Two messages later I asked for a plain round moon, the same as the sun. It was my own request that I took out.

One question changed the design more than any correction. The starting number used to pick one of 3 kinds of scene, a lake, a river or a gorge, and the whole scroll stayed that kind. I asked whether it needed to choose at all. Now the country changes as the scroll goes, from calm water to steep gorges and back, and the number only says where the journey starts.

What I still don't know is whether the next drawing will take fewer messages. Everything I said about ink drawings is written down where the agent reads it before it draws. No new drawing has been made from it yet.

The [painting is in the Lab](/lab/ink-mountain/), and how it is put together is in [Drawing with dice and noise](/library/drawing-with-dice-and-noise/). I have unrolled a few arm's widths of it. The rest is still rolled up.
