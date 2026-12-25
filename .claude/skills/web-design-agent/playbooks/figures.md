# Figures and drawings

An umbrella: open it for any drawing on the site (a cover, a hero, an illustration, a 3D or canvas
scene, a LEGO model, a room, a voxel world, a baked plate, an icon). Every drawing is a figure,
so the figure playbook comes first, and the table then names the playbook that owns the kind. Links
are paths in the site's `.claude/skills/`, where this agent runs.

## Route

| The work | Open, after [figure](../../figure/SKILL.md) |
|---|---|
| A whole scene in the monoline hidden-line pen (the lab hero, the work cards, a game's table such as Meltdown's plant): its inventory, the registry, the checks at the build, its sheet | [hidden-line](../../hidden-line/SKILL.md); a game's table also follows the browser game playbook's rules on the look |
| A real object, assembly or part as a hidden-line or engineering drawing, the isometric work cards included, and their words | [drawing](../../drawing/SKILL.md), which sets its words by the lettering playbook |
| A hidden-line scene made from a source (a repo, a radar day, a prompt, a text, an image), or a part added to the hidden-parts library | [scene-compose](../../scene-compose/SKILL.md), which builds the scene from the library's parts and its checks |
| Anything built in LEGO | [lego](../../lego/SKILL.md) |
| Hardware atlas models, wiring, repeated parts, SVG exports | [hardware-atlas](../../hardware-atlas/SKILL.md) |
| A seeded themed room: proportions, layout, furniture, materials | [tabletop-room](../../tabletop-room/SKILL.md), then [seeded rooms](seeded-room.md) |
| Lighting a room: source, exposure, fill, shadows, glow | [room lighting](lighting.md), with `templates/lighting-brief.md` |
| A procedural voxel world: biomes, placement, camera | [voxel-agent](../../voxel-agent/SKILL.md) |
| A voxel world's lighting, weather and emission | [voxel atmosphere](voxel-atmosphere.md) |
| The zoom dive: chip, region, city and room layouts | [deepdive-agent](../../deepdive-agent/SKILL.md) |
| A baked plate: render, budgets, manifest, parts moving over it | [art-render](../../art-render/SKILL.md) |
| A baked plate drawn in pen and wash (rooms, furniture, shelves, desks) | [pen-and-wash](../../pen-and-wash/SKILL.md) |
| A framed picture in a baked plate drawn in graphite pencil | [graphite-pencil](../../graphite-pencil/SKILL.md) |
| A real object drawn as a hatched pen-and-ink illustration in isometric view (a graphics card, a device, a machine part), shaded only by hatching | [pen-and-ink](../../pen-and-ink/SKILL.md) |
| A static SVG icon for a slide or a page | `slide-icons` (visible on its own: slides use it too) |

## A drawing asked for in a few words

When the ask is a sentence, a few keywords or an article, and no brief lists the drawing's contents ("make me
a scene of X", "create me a GPU in black and white with details"), the creative agent goes first, as the owner
asked on 11 December 2026: it "can come up with a prompt base off keywords or short details or descriptions
into a proper prompt, adding creativity into it". It is the vault's `Playbooks/creative_agent` (`SKILL.md`),
read in the vault: it has no copy on the site. It reads the owner's creative taste, turns his plain words
into the terms of the table above, picks the playbook from them without being told, and returns a brief
(`creative-brief/1`) with the idea, the setting, the layout and camera, every item, one accent, the motion and
the hand-over in that playbook's own input fields. Then open the playbook the brief's `route` names, and draw
from the brief: what the brief settles is not decided again. A rule of the drawing playbook still outranks the
brief; where they disagree, follow the playbook and say so. An ask that already lists its contents, or a
change to an existing drawing, skips this step.

## A drawing generated from a source

When a drawing is generated from a source (a repo, a prompt, a text, an image) rather than drawn to a brief that
lists its contents, compose it from named parts, as the owner asked on 10 December 2026: "pick a few words or
concepts that you want from the repo and your breakdown of the repo, then generate the image you want from ready
components or create new that don't exist, and make them coherent" (R-FIG-34). Break the source down, pick 3 to 5
concepts, map each to a ready part of the kind's library by its labels, add a part to that library only when none
fits, and let the library's checks hold the scene together. A drawing that moves tells the source in
beats, one at a time and in the order the source has them happen, and a part moves only for a step of
the source (scene-compose R-SC-32 to 34, from the owner's review of the post covers, 22 December 2026). For a hidden-line scene the library and the steps are
[scene-compose](../../scene-compose/SKILL.md); a kind with no library yet starts one the same way before its
second generated drawing.

## Rooms

For rooms, start from `templates/lighting-brief.md`; use `kernel/INDEX.md` and `checks/README.md`
for contracts and commands. Keep the table as the primary activity, the camera, ceiling and
support contracts and the global figure limits. When room vault feedback is requested, use
`agent-feedback/1` inbox entries and scoped attachment bundles of guidance, templates, references
and focused scripts. Link the exact source revision; keep application source, package metadata,
raw logs, reports and images in the source project. The voxel playbook keeps its own source and
evidence archive workflow.

For the 11 November surface-separation correction, follow lighting rules L9 to L11 and run
`npm run rooms:tones` alongside the existing checks. Inspect per-role values, world-space gradients
and the images that failed before; a global histogram is not enough.

## Every figure

A figure never holds the page (WEB-PERF-4 to 6): bake what never changes, and a heavy figure that
cannot be baked is plotted in as part of its look. Read [motion and performance](motion.md) when a
figure moves or is heavy.
