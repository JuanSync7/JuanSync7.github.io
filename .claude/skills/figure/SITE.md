# Figure: this site's scoped exceptions

The site's own file beside the synced figure playbook, never synced. Read it when the figure is one it names.

## Explicit room-colour exception

For `pixel-still` room work, also read
[`tabletop-room`](../tabletop-room/SKILL.md). The user requested themed full colour
and a monochrome switch on 7 November 2026. Only this scene's colour mode uses the
separate room material/light palette and its dedicated checks. The night palette,
other figures and their global thresholds retain the rules above.

## Requested voxel atmosphere

For `voxel-scene` and `voxcel-island`, the user explicitly requested source glow, fog,
cast shadows, evening/night light and matched visible weather on 9 November 2026.
Use the [web design atmosphere playbook](../web-design-agent/playbooks/voxel-atmosphere.md)
for this scoped treatment. Keep emission attached to actual scene sources, the existing
night palette, and the unchanged generic audit limits. The generic no-glow restraint
continues to govern other figures; this is not a site-wide bloom or palette exception.

## Requested character colour diffusion (`lego-eeyore`)

For `lego-eeyore` on `/lab/lego/`, the user explicitly requested authentic Winnie-the-Pooh colour
diffusion and anatomical differentiation (three-tier periwinkle coat, lavender-grey stitched belly,
rosy-fawn bulbous muzzle, dusty-orchid inner ears, and storybook pink tail bow) on 25 December 2026.
Like `dev-desk`, `[data-figure='lego-eeyore']` is excluded from `--pp-figure-filter` in
`src/components/ui/figure-canvas.css` so its true character colours are not inverted on paper pages,
while its tokens remain inside `night` (`--nt-world-*`) and pass the unchanged global look audit.

## Small hidden-line scenes that repeat on a page

The home page's six experience cards (`experience-icon`) are hidden-line scenes (R-FIG-28), drawn
with the kernel's `Sketch` and `monodraw`, but the figure is a 2D canvas figure with `style: 'three'`.
Six cards each with a WebGL context would sit beside the page's three scenes, so all six share one
hidden renderer, `kit/hiddenshared.ts` (`Small`, `paintSmall`), which copies each picture onto the
card's canvas, marks `data-renderer`, and draws the earlier hairline icons when there is no WebGL.
On software WebGL it drops MSAA and redraws at 4 fps, as heavy scenes do. A new small scene is a
`Small` in its own kit file (`kit/exp*.ts`): floor and frame from `kit/expbase.ts`, `clashes()` at
build (thrown by the renderer), and a visible change between 0.8 s and 2.6 s (R-FIG-30).

## Wires and cables

The rule is R-FIG-32 (`references/rules.md`) and the code is the drawing kernel's `cable.ts`, both
synced from the vault. The site's side: `PX` in `kit/expbase.ts` is the cards' pixels per metre on
a phone, `hiddenshared.ts` throws on `cableIssues()` beside `clashes()`, and
`npm run figures:cable:selftest` (in `npm run check`) is the rule's eval.

## The ink landscape (`ink-mountain`)

Juan's rules for the endless ink landscape, set from 27 November to 1 December 2026. Its kernel is
`kit/ink*.ts`. `npm run figures:ink:selftest` (in `npm run check`) holds the rules marked *checked* and
proves each check still catches a break. The rest are held by the kernel's own shape and by reading
the seed sheet.

- **The place drifts, the seed does not fix it** (1 December 2026). Nothing about the kind of place is a
  seed choice. Slow waves of smooth noise, each far longer than a mountain, steer how tall and sharp the
  mountains are, which trees and boats belong and how often things appear (`journey` in
  `kit/inkplace.ts`); every strip asks with its own chunk's place in the scroll, so they agree. Only
  the two water lines are constant, so nothing tears or clips. The seed says where the journey starts:
  the hour and the pace. Dice still decide what stands where. *Checked.*
- **Day and night turn with the scroll** (1 December 2026). The sun rises from behind the mountains,
  crosses and sets; then the moon does the same. Both are plain rounds, the moon the smaller: he tried
  the crescents of the cycle and chose the simple round, which suits the look. Small
  stars (ink, never the signal) come out and fade before dawn (`kit/inkheaven.ts`). *Checked.*
- **One colour.** The sun or moon is the only signal, taken once, in `kit/inkheaven.ts`. Nothing is highlighted on hover:
  the pointer holds the scroll and the read-out names what is under it. *Checked.*
- **Shade hugs the ridge.** A shaded side is drawn again in two or three broken lines just under its
  ridge and running with it. No hatching down the faces (he compared three versions and chose this).
- **Rivers stay on their mountain.** A river rises in a saddle and runs to the lake in one unbroken
  flow (no waterfall or splash part way), inside the outline of the mountain it rises on (`riverCourse`, `courseIssues` in `kit/inkcourse.ts`). Nearer
  spurs are drawn over it, so it runs behind a hill, never across one. *Checked.*
- **Temples are grown into the mountain.** Below the ridge on a natural rock ledge (no masonry) with a
  path winding down, or at the mountain's foot. Never on a summit. Nothing grows in front of one: its
  bushes and trees stand clear to the sides by their own reach (`standClear`). *Checked.*
- **The near bank has its own buildings.** A small wayside shrine (a pagoda there read as a toy), and
  very occasionally a great rest house, an open pavilion far larger than anything by it. *Checked.*
- **The lake has a far bank.** A low strip of ground with bushes, reeds and small trees separates the
  mountains from the water, and the reflection starts under it.
- **Water.** It mirrors the near ranges and the far bank in broken pieces. A fish is a soft shadow
  with rings spreading above it, never a drawn fish. *Checked.*
- **Grass and lilies.** Water grass grows only at a water's edge: between the bank's stones and on a
  pond's rim. Ponds carry lily pads, each one turn of the brush, never an outline. *Checked.*
- **No leaf hangs in the air.** Every leaf, needle and willow strand touches wood already drawn (its
  trunk, branch or stem), and a forest is whole trees with no loose marks. The selftest draws 200 of
  each tree with a recording brush and fails on one loose leaf. *Checked.*
- **Everything is a brush mark.** Pots, tables, posts and pads are laid in strokes like the rocks and
  trees, never ruled outlines.
- **Randomness is real.** Choices come from each chunk's own hashed stream, which the selftest holds
  uniform and independent (chi-square and lag correlation over 2,000 chunks). Smooth noise is for
  wobble and ridge shape only, never for a choice such as a mountain's height. *Checked.*
- **The near ground is planted.** Flowers, ferns, bushes, stones and young trees on the flat ground
  in front, clear of the ponds. Trees on the bank are small and scattered at random, in mixed groves.
- **A bonsai stands on its stone table** on flat ground, never on a rock (`tableBonsai` is the only way
  to draw one), its pot and table brushed. *Checked.*
- **People are simple.** Straight-backed: a robe that narrows from the hem and rounds over at the
  shoulders (no cut corners), a touch for the head, and a crisp, solid conical hat sitting on the head.
- **Clouds are lines** of varied length and thickness, each far longer than it is thick. No curls,
  scroll clouds, ovals or soft banks. They are used sparingly in the open sky (most of it is empty),
  and a few lines may lie round a mountain's top as cloud. Fog crosses the far ranges and thin mist the near ones. *Checked.*
- **Birds.** Cranes glide in a loose V, small birds pass far off, a crane may stand in the shallows.
