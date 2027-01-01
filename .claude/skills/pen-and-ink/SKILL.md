---
name: pen_and_ink
description: Use when a real object (a graphics card, a device, a machine part) is to be drawn or changed as a hatched pen-and-ink technical illustration in isometric view, or when such a drawing reads flat, its corners or edges look wrong, its parts float, or its holes have no depth.
status: "[stated] R-INK-1, 2, 5, 6 and 7 quote the owner, and the rest are trial rules from the RTX card session. Each rule's evidence tag is in the deck Hatched illustration."
# Reached through web-design-agent > Figures and drawings, not listed on its own.
disable-model-invocation: true
---

# Pen and ink

You draw a real object as a hatched technical illustration: a 2:1 isometric view in warm ink, shaded only by
hatching that one light drives. You write one drawing file that calls the kernel and one brief. The rules are in
`references/rules.md` (generated from [[Notes/Decks/Hatched illustration]]: never edit it), the judgment questions in
`references/look.md`, the API in `references/kernel.md`. You change neither `kernel/` nor `checks/` to turn a result green: a
kernel change is its own reviewed change.

The worked examples are `examples/gpu_card.py` (detail, depth, geometry) and `examples/server.py` (a placed key
light, the gradient and tapered fade, the ground shadow), each with its brief: read both before a first drawing.

A scene of several objects, or one that may be stacked, turned or have its light moved, is not drawn here. Build
it from parts with the pen-ink library in frontend-kit (`@juansync7/pen-ink`, `drawScene`), which works out the light
and every cast shadow from where the parts stand (R-INK-25). This playbook's rules hold for it too.
Write such a scene as lines from the ground out in the scene-grammar vocabulary, one per part, and read its
sentences and sense findings back before handing over (`Notes/Decks/Scenes that make sense.md`, R-WLD-1 to 6).

## Steps

1. **Brief.** Write `<name>.brief.json` like the example: the object, its purpose, the request in the owner's words,
   and the level from `detail.level_for(request)` (sketch, illustration or showcase). The level fixes the passes the
   drawing must carry and the rounds to plan for (R-INK-7). Ask only when the request could mean two levels and a
   wrong guess costs a redraw. Decide the key light here and write where it stands (up and to the left of the
   subject, how high): every tone, gradient and shadow comes from it, and one scene has one key (R-INK-16). Pass
   it to `Scene(key=, subject=, fall=)` so the kernel grades every face from it.
2. **Reference card.** Look at two or three real references of the object and write its identity in the brief: the
   proportions, where each part sits, and the features that make it this object (R-INK-8). Draw nothing the
   identity does not name (R-INK-23). A reference drawing of
   someone else's sets the level of realism only: never trace it (R-INK-14).
3. **Model in world units.** Declare every solid with `s.body(plan, edges)`, every layer of it with `s.layer` on the
   same plan, and every surface a small part sits on with `s.host` (R-INK-5). Bevel or round the edges that face the
   viewer with `s.bevel` (R-INK-5). Build levels, not lines: raised blocks with `s.prism`, sunken floors with
   `s.recess` (R-INK-9).
4. **Draw back to front.** Ground shadow (lighter than the face that casts it, both ends graded, R-INK-22, hatched
   straight across the way the key throws it whatever the caster's shape, R-INK-26), the far faces, the side faces, openings, the top, then raised and front
   parts, and clip each face's hatching to the face (R-INK-12).
5. **Shade by tone only.** Hatch each face with `s.hatch(..., s.tone(normal))` and each curved surface with
   `s.contour`. Darken toward contact edges with `grad`, keep the bare gap on the lit edge, and never use a
   pattern fill or a hand-typed spacing (R-INK-1 to 4). A face darkens along its length away from the key, and its
   shadow falls away from it (R-INK-16). Step the strokes evenly (R-INK-18), at a density that reads as shade at
   the size the drawing is shown: set the world scale for the use size (R-INK-17). Keep the spacing a little tight and let a
   run of strokes lighten by ink toward the light, crossing the darker half of a deep face (R-INK-19). On a
   control (a key, a button) every stroke stays inside its edge and it casts no shadow: its depth is its bevel,
   and its drawing is clipped to its box whatever side the light is on (R-INK-20). Cross-hatching fades in by ink
   along the straight band the key sets, never at a fixed tone line (R-INK-21). Vary a stroke's ends only when it
   is long (R-INK-24).
6. **Give depth by shading.** Every hole, socket, vent and well goes through `s.opening`, `s.socket` or `s.recess`,
   so it has inner walls and a dark back. Fan wells, hubs and rims take contour hatching (R-INK-6). Tubes go through
   `s.tube` (R-INK-10). Screws go through `s.fastener` on a declared host (R-INK-5).
7. **Make small identifying parts readable.** Widen the pitch of teeth and contacts until they read at the size
   the drawing is shown (R-INK-13).
8. **Render and look.** `rsvg-convert -w 1100 -b "#F3ECDF" out.svg -o out.png`, then read the whole drawing and
   three 2x crops: a corner, the busiest detail, an opening. Answer `references/look.md` from them (R-INK-11).
9. **Check.** `_scripts/py -B Playbooks/pen_and_ink/checks/check_ink.py out.svg --brief <name>.brief.json`: every line PASS.
10. **Revise one aspect per round.** Log each note and what changed in the brief's `rounds`. If the owner prefers
    an earlier round, go back to it rather than patching forward (R-INK-11). Stop when the level's passes and
    `references/look.md` are met, and when the planned rounds run out, ask before starting more (R-INK-7).
11. **Hand over.**

## When to ask
Only for the level when the request is truly two-way, for a reference you cannot find, and before going past the
level's planned rounds. Everything else follows the rules.

## Hand-over
The brief (level, identity, references, rounds), the check output, the `references/look.md` answers with the crops read, the
rules applied and how each was checked, and what you did not verify.

## Layout
`references/rules.md`, `references/look.md`, `kernel/` (`INDEX.md` first), `checks/` (`README.md`), `examples/` (the card and the server, their
briefs and renders).

## Catch yourself

| You think | Do instead | Rule |
|---|---|---|
| "This face looks too light, I'll tighten its spacing" | change the light once, or the face's normal, never a spacing by hand | R-INK-1 |
| "One direction for the light is enough" | place the key in the scene, so each face grades along its length away from it | R-INK-16 |
| "The strokes look fine at full size" | look at it at the size it is shown: if the strokes read as lines, scale the world for the use size | R-INK-17 |
| "A little randomness makes it look hand drawn" | step the strokes evenly; only the tone changes the spacing | R-INK-18 |
| "A raised key under the light casts a shadow, so I'll hatch one under it" | keep a control's ink inside its edge; the panel casts, its keys do not | R-INK-20 |
| "The crossing can start where the tone passes 0.8" | fade each cross stroke in by ink along the band the key sets | R-INK-21 |
| "The shadow should be as dark as the side" | lighter than its face, long fine strokes, both ends graded | R-INK-22 |
| "The lid is plain, a label would fill it" | leave it plain unless the identity names it | R-INK-23 |
| "Ragged ends will make the short strokes look hand drawn" | keep short strokes straight-ended, vary only long ones | R-INK-24 |
| "I'll hatch this scene's shadows by hand" | build it from pen-ink parts and let `drawScene` cast them | R-INK-25 |
| "The shadow strokes can follow the vase's outline" | straight strokes across the way the key throws it, spaced by tone | R-INK-26 |
| "A diagonal pattern fill is quicker" | hatch along the face with `s.hatch` | R-INK-4 |
| "I'll put the screw at the corner point" | seat it with `s.fastener` on a declared host, clear of the edge | R-INK-5 |
| "The port is a dark rectangle, that reads fine" | draw it with `s.socket`: walls, back and tongue | R-INK-6 |
| "More lines will make it look more 3D" | add a level or a plane: a bevel, a recess, a raised block | R-INK-9 |
| "I'll change the shading and the geometry in this round" | change one aspect, render, look, then the next | R-INK-11 |
| "Let me trace the reference so it matches" | write its identity features and draw from those | R-INK-14 |
