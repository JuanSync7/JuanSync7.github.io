# Kernel and commands

The pen is the drawing playbook's kernel (`astro/src/figures/kit/drawing/`, synced from the vault, never edited here);
a figure reaches it through `kit/draft.ts`. What this playbook owns is the site's side: the view, the registry, the
cull and the checks. Paths are from `astro/src/figures/`.

## The pen (`kit/draft.ts`)

| Call | What it does |
|---|---|
| `new Sketch()` | an empty scene, in metres |
| `k.object(name, draw)` | every part drawn inside belongs to `name` (the clash check works by object) |
| `k.at([x, y, z], yaw, draw, pitch, roll)`, `k.frame(m, draw)` | draws in a moved and turned frame |
| `k.moving(name, pivot, draw)` | parts that move, kept apart and handed back as their own group |
| `k.box`, `cyl`, `lathe`, `ball`, `torus`, `tube`, `slab` | solid parts; `{ fill: 'none' }` is glass, `{ fill: 'signal' }` the working part, `{ tier }` the tone |
| `k.line`, `k.circle`, `k.rect` | detail lines with no solid: a hair (1 mm) proud of their face |
| `cable(k, { name, pts, r, px, … })` (`kit/drawing/cable.ts`) | a real cable run, port to port |
| `k.clashes()` | every pair of objects standing in each other |
| `drawBaked(b, own)`, `reveal(group, u)` | draws baked numbers; shows the first part of a moving group's lines |

## The site's side

| File | What it holds |
|---|---|
| `kit/hiddenview.ts` | `DIR` and `LOOK` (the one view), `RIGHT` and `UP`, `CAMERA` (distance, near, far), `cameraAt(dist)` for a scene that declares its own distance, and `frameCamera(cam, frame, w, h, margin, dist?)` |
| `kit/hiddenline.ts` | `HIDDEN`: every scene with its build, frame, figure, plates and device-pixel range, its camera `dist` when deeper than the room, and a small scene's motion |
| `kit/cards/plantscene.ts` (`plantHidden`) | a scene made for a game: one `HiddenScene` per table setting; the game's bake (`kit/cards/plantbake.ts`) ships each through `shipScene` and draws the result as an SVG sheet (R-HL-13) |
| `kit/hiddenscenes.ts` | the small scenes (`Small`: build, move, frame) the cards draw |
| `kit/hiddenshared.ts` | the one shared renderer the cards draw with (`preloadSmall`, `paintSmall`) |
| `kit/hiddendepth.ts` | the plates as a depth field: the nearest plate and its slope under any point on screen |
| `kit/hiddencull.ts` | `cullBaked`: removes every stretch of still line a still plate hides, cut where it crosses |
| `kit/hiddencheck.ts` | the checks on what ships: `frameIssues`, `leakIssues` (with `inked`), `sunkIssues`, and `LIMITS` |
| `kit/hiddenship.ts` | `shipScene`: build, clashes, cables, bake, cull, then every check and the motion sweep |
| `kit/bakedio.ts`, `kit/bakedplates.ts` | packing and loading the baked file; merging a big scene's plates in the page |
| `pages/baked/[scene].json.ts` | the build: every registered scene through `shipScene`, failing on any finding |

## Commands (from `astro/`)

| Command | What it proves |
|---|---|
| `npm run hidden-line:check` | every registered scene ships clean, and the build mechanics hold, nothing in `src/figures` or `src/pages` baking outside `shipScene` included (in `npm run check`) |
| `npm run hidden-line:selftest` | each check still catches its planted fault, and a sound scene passes (in `npm run check`) |
| `npm run figures:clash:selftest`, `figures:cable:selftest` | the clash and cable checks, on their own fixtures |
| `npm run figure -- <figure>` | the figure audit and its sheet in `figures-out/<figure>.png` |
| `npm run build` | bakes every scene; fails on any finding |

## Limits (`LIMITS` in `kit/hiddencheck.ts`)

`frameTol` 5 mm past the frame; `depthRoom` 0.5 m inside the near and far planes; `sunk` 4 mm; `margin` 1.25 of a
pixel's worth of slope; the cull judges points no more than half a device pixel apart at the largest size and finds
each crossing by halving twelve times. Change a limit only with its reason in the commit message, and run
`hidden-line:selftest` after.
