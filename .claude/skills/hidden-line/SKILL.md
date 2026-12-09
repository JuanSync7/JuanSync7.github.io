---
name: hidden_line
description: Use when a 3D isometric hidden-line drawing, monoline (a whole scene such as the lab room, or a small scene such as the home page's work cards) is built or changed on juansync.dev, or when one shows a line through a solid, a part cut off at the edge, a part standing inside another, a cable in the air or a detail that has vanished.
status: "[stated] R-HL-4, 7 and 8 quote the owner (1 December 2026); R-HL-1, 2, 5, 6 and 10 were R-FIG-27 to 32 of the figure playbook; the rest are trial rules from the same day."
# Reached through web-design-agent > Figures and drawings, not listed on its own.
disable-model-invocation: true
---

# Hidden line

You draw a whole scene as an engineer's line drawing: real 3D parts, one thin line, no shading, and every line a
solid would hide left out. The scene is drawn live in the browser so it can move, but every number that never
changes is worked out at the site's build. You write the scene's parts, register it, and let the build hide its
lines and check it. You change neither the pen (`kit/drawing/`, the drawing playbook's kernel) nor the checks to
turn a result green.

The rules are in `references/rules.md`, the judgment questions in `references/look.md`, the code and commands in
`references/kernel.md`. Read the lab room (`figures/kit/labroom.ts`) and one card (`figures/kit/expmeter.ts`)
before a first scene.

## Steps

1. **Brief.** Settle the scene before building it: the objects wall by wall or zone by zone, the camera, where the
   signal goes and the one motion that says what the work did. When the request only names the subject ("a
   lab"), propose the inventory and wait for a yes (R-HL-1).
2. **Model in metres, as named objects.** Every part goes inside `k.object(name, …)`; parts are `box`, `cyl`,
   `lathe`, `ball`, `torus`, `tube`, `slab`; moving parts go in `k.moving(name, pivot, …)`. Every part sits on
   or against what holds it, never inside it (R-HL-5). Glass is a solid with `fill: 'none'`: it hides nothing.
3. **Details on their face.** Draw labels, seams and keys with `line`, `circle` and `rect` a hair proud of the
   face they mark (1 mm), never under it, where they vanish (R-HL-9). Cables go through `cable(k, …)` from
   port to port along real surfaces (R-HL-6).
4. **Tone, not weight.** Use the four tones: `edge` for outlines, `soft` for doors, shelves and liquids, `faint`
   for floor joints and keys, `hot` for the one working thing. Never a light, a shaded or see-through material,
   `EdgesGeometry` or a line material of your own (R-HL-2).
5. **Register it.** Add the scene to `HIDDEN` in `figures/kit/hiddenline.ts`: its build, the frame its camera
   fills, the figure that shows it, and the fewest and most device pixels it is drawn at (R-HL-4). A small scene
   is a `Small` in `kit/hiddenscenes.ts` and is registered from there. A scene deeper than the room gives its
   camera `dist` (R-HL-14). A drawing a game or a page bakes for itself, one per setting, is shipped through
   `shipScene` for every setting and registered once for the bench (R-HL-13): the Meltdown plant is the example.
6. **Mount it from the baked numbers.** The figure exports `ready` that loads the baked file, draws it with
   `drawBaked` (or `paintSmall` for a card), and frames its camera with `frameCamera` on the same frame (R-HL-3,
   11). The page never works out lines.
7. **Check.** `npm run hidden-line:check`. Every scene must read ok: no clashes, cables to their ports, nothing
   outside the frame at rest or in motion, no line that would show through a plate, no sunk detail (R-HL-7, 8).
   The build runs the same checks and fails on any finding.
8. **Fix the scene, not the check.** A leak between a moving part and what it passes means the gap is under a
   pixel's worth of depth at the smallest size: move them apart. A sunk detail: lift it proud. A part out of
   frame: grow the frame or move the part. See the table below.
9. **Look.** `npm run figure -- <figure>` and read `figures-out/<figure>.png`: the still, the motion frames, the
   phone frame and reduced motion. Answer `references/look.md` (R-HL-10, 12).
10. **Hand over.**

## When to ask
For the inventory when the request names only the subject, and before changing the pen or a check. Everything
else follows the rules.

## Hand-over
The scene and its registry entry, the `hidden-line:check` output for it (segments shipped, line hidden, time), the
sheet read and the `references/look.md` answers, the rules applied and how each was checked, and what was not
verified.

## Catch yourself

| You think | Do instead | Rule |
|---|---|---|
| "EdgesGeometry gives me the outlines" | draw it with the pen: hard edges and the view's silhouette | R-HL-2 |
| "A faint line can just be a see-through one" | use the `faint` tone, mixed onto the ground | R-HL-2 |
| "The leak is only a pixel, I'll raise the margin" | move the moving part clear, or lift the detail | R-HL-7 |
| "I'll draw the label exactly on the face" | lift it 1 mm proud; exactly on is a tie the plate can win | R-HL-9 |
| "The part pokes out a little, the frame is close enough" | grow the frame or move the part | R-HL-8 |
| "I'll work the lines out in the page, it is quick here" | register it; the build bakes, hides and checks | R-HL-4, 11 |
| "I'll aim this camera by hand" | `frameCamera` on the scene's frame | R-HL-3 |
| "It is drawn with the pen, so it is a hidden-line drawing" | ship it through `shipScene` and read its sheet: the pen alone checks nothing | R-HL-13 |
| "The site is too deep for the camera, I'll widen `CAMERA`" | declare `dist` on the scene and pass it to `frameCamera` | R-HL-14 |
| "The bedding can run under the hut, nobody sees it" | keep every part inside what holds it, clear of what stands on it | R-HL-5, 9 |
