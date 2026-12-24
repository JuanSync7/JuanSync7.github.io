---
name: site-taste
description: Use when designing or changing any page, section, component, layout or motion on juansync.dev (anything that is not a figure; figures use the figure skill). Holds Juan's frontend design taste as he stated it, the system the site already uses, what he has rejected, and the questions still open, so new work matches him instead of a generic default.
# Reached through web-design-agent > Page design, not listed on its own.
disable-model-invocation: true
---

# Juan's taste, for the pages of juansync.dev

The figure skill decides how a **drawing** looks. This skill decides how everything around it
looks: pages, sections, cards, navigation, motion between pages. Read it before you design;
check your work against "Before you ship" at the end.

Three kinds of evidence sit here, and they are not equal:

1. **Stated**: Juan said it. Quoted, with the date. These bind.
2. **Built**: the system the site uses now (tokens, layouts, rules). Follow it; it is how the
   stated taste was turned into code, and changing it is a decision for Juan.
3. **Open**: questions the evidence does not settle. Do not decide them; ask, or leave the
   choice visible in what you hand over.

Research recommendations (the creative-web survey of 17 Oct 2026) are none of these: they are
options, not taste.

## Stated

**Reading measure and breathing room** (18 Nov 2026)
- Comparing a post with Vercel's docs in dark mode: a line of body text holds 70 to 81 characters
  ("somewhere between 70-81 make sense for line length make that the rule"); narrowing his own window
  felt "much more comfortable". The article keeps that measure on wide screens and the extra width
  becomes room between it and the side panels ("the breathing room make sense"). Built as
  `--pp-doc-measure` and `--pp-doc-gap`; `presentation:browser` measures it on rendered lines.

**One signal colour, orange** (18 Nov 2026)
- "can we remove all the teal i feel like we dont need it and it confuses the system like the
  slideicon i can see a teal again." The signal is the paper orange everywhere: the night tokens,
  the figure palette, slide and hardware icons. This settles the old lime-or-teal question; the
  quotes about a teal city below are history.

**Presentation pages and readable hierarchy** (6 Nov 2026)
- A landing page makes a concise, high-level pitch; buttons lead to subpages for the full explanation.
  Keep the problem, purpose and useful next action clear before the technical detail.
- Keep the established theme while making presentation pages more minimal, modern and sleek. Use
  purposeful transitions and section highlights; the user explicitly asked for GSAP or a suitable library.
- The landing page should have a coordinated scrolling animation. Use scroll position to drive
  transitions, with a readable static reduced-motion view and normal browser scrolling.
- The vault hero should be a proper hairline file cabinet with folders that rise and can be opened
  (6 Nov 2026). Stronger scroll transitions are welcome on this landing page; keep the established
  palette, native scrolling, functional destinations and static/reduced-motion alternatives.
- Titles, body text and comment lines must read as distinct levels. Keep comments readable instead of
  fading them away. The shared presentation roles and their checks hold the implemented contrast policy.
- Reusable actions may have a paper-written, retro-modern, three-dimensional/isometric feel. Keep depth
  purposeful, labels clear and focus/pressed/disabled states real. This is a scoped update to the older
  flat-only UI convention, not permission to fill every page with shadows or motion.

For new system presentation pages, start from `PresentationLayout.astro` and `PaperAction.astro`.
Use `/design-system/#paper-actions` and the landing-page recipe there. Run the presentation source,
built-page and browser checks. Retrieve applicable writing and organization guidance through the
user's task briefing; private policy records stay outside the website build.

**The reference.** "My site, juansync.dev, is the reference for my taste." (3 Oct 2026)
"Frontend design needs taste, which AI lacks. I set the direction and the templates; AI
implements." The direction is his; propose, don't impose.

**Where each style goes** (3 Oct 2026)
- "Document-style pages should be minimalistic."
- "Casual pages and summaries should be a little cyberpunk, with a space theme."
- "'Minimal' means my article page. Same dark palette and fonts, fewer colours, almost no
  motion. It is the theme turned down, not turned off."
- "A proper learning article with words gets the paper-and-ink style of my /learn articles,
  with just a highlight colour."
- "If there is code, it goes in a macOS-style terminal window."
- (17 Nov 2026) The terminal follows the theme: "i want a the white version when the background is
  light." A warm white window on the cream page, the dark window on the night page.

**Buttons, arrows and the header** (17 Nov 2026)
- "a lot of the buttons have arrows for no reason." An arrow stays only where it says something the
  label does not: ↗ on a link that leaves the site, ↓ on a download, → or ← on a pager or a
  next/previous control. Internal links, actions, copy buttons and card calls to action carry none.
  PaperAction shows an icon only when one is passed.
- The design system's own buttons are the site's buttons: PixelButton, not a one-off style.
- "make the header cover fully across the width of the page": the nav's scrim runs edge to edge,
  over the punched strip and margin line, so content scrolling under it is covered.
- Icons drawn in the night palette (HardwareIcon, SlideIcon) take the page's colours through the
  figure filter, like every figure. Only a download preview shows the exported colours (`exact`).

**Pop-ups are sheets of the notepad** (1 Dec 2026, about the Meltdown rulebook)
- "the 'how to play' pop up don't have the punch holes, add that to match the aesthetic and make
  sure this is capture as a design system template." Anything that opens over a page is a PaperDialog:
  the punched strip and the margin line down its left edge, as on every page. It is in the design
  system with its blueprint (`paper-dialog`). A pop-up styled as a new surface is wrong.
- A game's rulebook teaches with drawings first: "a step by step with drawings, making it easier to
  understand with graphic rather than just words."

**Lines you can see** (3 Oct 2026)
- "I like to be able to see the lines and characters, or a low-poly drawing, so that it
  emulates a real diagram." Admired: shan-shui-inf; a low-poly line shader of city skylines
  and 3D objects shaded with lines.
- Generated images: "not super sharp detail, but a watered-down oil painting or watercolour
  style."

**The city style** (17 Oct 2026, about the home hero)
- "for the low polygon shapes, make them wireframe instead of grey polygon."
- "we can have white and teal accent", vias that are "teal colour and have an animations of
  some thing travelling thru them", "teal animation of streaks or windows lighting".
- "envision the layers like PCB where there are some round cylinders as well", "proper city
  design to the layers like blocks, apartment, parks".
- "currently this is the correct style of design that i want." (after the archipelago)
- (24 Oct 2026) Shown an isometric hard-surface illustration (dark solids toned by face, bevelled
  corners, thin bright edges, only visible edges drawn), he asked: "can you do the hero city with
  this isometric hard surface illustration? But don't delete the old wireframe." Both looks are
  kept; the hero switches between them.
- Things should work as a system, not stand side by side: production lines "look
  disconnected and not as one"; power lines "dangling" need "a proper power station and then
  power distribution"; "when there is airplane there need to be an airport."

**Motion he went looking for** (17 Oct 2026): scenes that change without scrolling down, a
rocket taken apart step by step, zoom transitions, page transitions, "good striking layout,
clean minimalistic layout, cool layout diagrams", low-poly and voxel art done properly.

**Flow charts and graphs** (18 Oct 2026): "every arrow must be at least the length of Slurm
to EDA tools" (60 map units on the home system map), "part of the flow chart or graph rule that
we need to have". A box that holds arrows grows to fit them; arrows never shrink to fit the box.
(18 Oct 2026, later) A line must not run too close to a box ("move right a little to not cut to close
to a box"), and a label must never be cut by a line. The full rule deck, with cases and examples, is
in the experience-vault, `Notes/Decks/Drawing diagrams.md`. Boxes with no input sit on the outside,
busy boxes on the inside; flow runs left to right or top to bottom where it can; few crossings.

**Light** (3 Oct 2026): "Not dark only: there is light too." For light, "not pure white, but
a more cream-coloured paper."

**Learn, blog and the trackers as one site** (24 Oct 2026, choosing between proposals): learn
article pages keep a paper-and-ink reading column inside the night page's nav, header and live
cover ("paper body, night chrome"); the /learn index and the three trackers move to the night
system; "Featured explainers" is one learn article per subject, flagged in its own frontmatter,
and a newer one takes the slot only if it covers the same ground better.
(19 Nov 2026) An article is shelved by `topic`, the library's shared list, and `subject` is gone. The
shelf keeps all three featured guides ("keep all 3"): `featured` is a plain flag with no limit per
topic. The tracker link under a guide comes from the article's own `tracker` field; none, no link.

**Reading on a phone** (25 Oct 2026): on a phone in dark mode the paper read as white, tables were
"hard to read" with so little room per column, and the terminal window was "a slider bar to read".
Built in response (his to keep or change): the paper is for light-mode readers and dark-mode readers
keep the night ground; on a phone each table row becomes a card with every value labelled by its
column, and code wraps with a hanging indent instead of scrolling sideways.

**The paper redesign, November 2026** (10–13 Nov 2026)
- Cards: "my cards are always transparent and separated only with lines"; "i prefer icons rather than these
  text": each card leads with an animated isometric hairline icon, not a big stat.
- Landing: concise visuals and short titles at full width; the long story moves to `/about` in article format,
  and `/about` sits in the top navigation.
- Colour: the exact signal orange in both themes, nothing muted; no grey panels behind content; code in the
  palette's terminal window; 60/30/10 for ground, ink and orange; text readable in both themes.
- Dark is the same notepad in gunmetal. The figure or room stage follows the page ground.
- LEGO and block scenes: design the scene as a proper isometric voxel model first, for reference only;
  on screen it is LEGO from the start, bricks pressed on one by one, slowly, then taken apart and rebuilt.
  Smaller pieces, street lamps, benches, unique architecture (13 Nov 2026, correcting an earlier build that
  showed the model and swapped it to bricks).
- "Let's build something" is a realistic 3D coder/gamer setup (13 Nov 2026): a modern desk, an ultrawide with
  a chat app streaming, a portrait monitor of code, a screen bar on the monitor, a detailed mechanical
  keyboard, a gaming PC with glass side, water cooling, fans and accent lights, a gaming chair, and several
  server racks behind, hot-wired to each other with jumper cables and cabled to the PC. Render it close.
- Hobbies: the word "Hobbies" hand-written on the left, stickers on the right, no hairlines above or below;
  no `// contact.sh` label and no lines around the contact scenes.
- Stickers: accurate objects (a grand piano, a shuttlecock, a swimmer in waves, a frisbee with wind, a travel
  bag), pasted on the notepad.
- Lab: each drawing style gets a page of its own, linked to its playbook with the styling and design described
  properly: "add this to the lab, just the main pen and ink and hatch styling, then make sure to add the playbook
  link to it and describe properly the styling and design" (30 Nov 2026, `/lab/pen-and-ink/` and
  `/lab/pen-and-wash/`).
- Links to a part of a page land on it, on every page: "any such kind of links should auto-scroll to the
  correct part of the page. this should apply generically" (1 Dec 2026, R-SHIP-15, WEB-NAV-1 and 2).
The rules and checks for all of this are the vault decks `Colour and contrast`, `Page layout`, `Designing and
judging pages`, `Voxel and LEGO scenes`, `Stickers and icons` and `Shipping the site`; the checks are
`npm run site:tokens` and `npm run site:pages`.

**Ink drawings** (27 Nov to 1 Dec 2026, about the Lab's ink landscape)
- One highlight only: "remove the orange highlight, the only highlight is the sun/moon." Nothing
  lights up on hover.
- Suggest, do not depict. "remove the fish shape, instead use like subtle shadow to show fish under
  the water." Clouds: "i prefer the lines of the cloud rather than weird ovals", "because it look more
  like ink strokes", and "use it sparingly". The sun and moon: "just the full moon and sun, a simple
  round suits the aesthetic" (the crescents were tried and dropped).
- Things belong where they stand. Temples are "built in the mountains" and "blend into the mountain",
  with nothing growing in front. A bonsai sits "on flat ground", not floating on rocks. Water grass
  grows "only on the banks", lily pads in the pond. A river stays on its own mountain.
- Shading follows the form: "the hatching only is very close to the actual ridge line and follow the
  direction of the ridge." No hatching down the faces.
- A person is a few strokes: straight posture, rounded shoulders, an angular cone hat that sits on
  the head. "i like the straight posture just that the shoulder is too angular."
- Every stroke matches the rest: "the lily pads need to match the ink strokes"; the bonsai pot
  "look out of place because of the stroke."
- Let it change as it goes: the kind of place should vary "as the scene goes" by waves or noise, "as
  long as they dont clip and look natural", with day turning to night as it scrolls.
- "make sure all of these become rules, checks or kernel."

## Built

- **Night system** (`astro/src/styles/tokens/`, `night.css`, `NightLayout`, `NightPage`):
  near-black ground, cool grey lines and inks, one orange signal (`--nt-signal`, teal until 18 Nov 2026). Every colour,
  size, gap, radius and duration is a token; a value that is not one gets added as one first
  (CLAUDE.md, styling rules).
- **Type**: Geist for text, Space Grotesk for display, JetBrains Mono for labels and meta.
  Large display sizes, 16px body at 1.6, a 640px reading measure. Labels are mono; the
  code-comment voice (`// 0x01 · how I think`) carries over from the old site.
- **Lines**: 1px hairlines in the line tokens; a card or panel is a hairline rectangle on the
  ground, not a filled slab with a shadow. Focus is a 2px signal ring.
- **Motion**: a figure moves only when the motion means something (figure skill). Page swaps
  crossfade, the nav holds still, a post card's cover travels into the post
  (`--nt-dur-morph`, `--nt-ease-out`). Scroll position is read, never hijacked: the reading
  progress hairline is CSS-only. Under `prefers-reduced-motion` nothing animates.
- **Drawings** are figures, made with the figure skill; text never goes inside a canvas.

## Rejected

- "i dont like the top layer. dont look like anything." A layer, a section or a building must
  read as something specific, not as filler.
- Grey solid polygons where wireframe was wanted.
- Pure white for a light theme.
- Read-outs and controls that are only there for the bench ("rest", "pan") on public pages,
  and scroll boxes inside a page where the content should simply flow (the lesson log).
- Parts that sit next to each other without a reason to: a line that ends nowhere, a cable
  that hangs, a plane with no airport.

## Open

Leave these visible, don't settle them yourself:

- **How much signal.** The figure skill wants one bright mark; the home hero runs the signal and white
  as the city's energy, at his request. Whether that is a showpiece exception or a site-wide
  licence is unsettled.
- **Signature pieces from the old site.** On 3 Oct he named "the lime accent on near-black,
  the code-comment labels, the typewriter headline, and the space and lofi scenes" as his
  signature. Only the labels survive in the night system.
- **A cream light theme.** Wanted in principle; not designed.
- **Typography.** Nothing stated; the current type came with the redesign mock-up.

## Before you ship

- Does every element read as a specific thing (no "doesn't look like anything")?
- Is it connected: does each line, flow or part go somewhere and come from somewhere?
- Flow chart or graph: arrows at least the minimum length, lines clear of boxes, no label cut
  by a line, few crossings? On the system map, `npm run map:check` measures all of it.
- Reading page: dark palette, fewer colours, almost no motion. Showpiece or summary: the
  space and city look may come forward.
- Tokens only; no hex, no magic pixel value; new tokens shown in `/design-system`.
- Hairlines and wireframe over filled slabs and grey solids.
- Motion that carries meaning, off under reduced motion; no scroll hijacking.
- Code in a terminal window.
- You looked at it, at desktop and phone width, before calling it done.
