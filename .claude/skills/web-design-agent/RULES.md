# Web design craft rules

Apply each scene family’s rules and evidence requirements within its own playbook.

## Code

Case: 17 November 2026. Juan asked that the file-length limits be a top-level rule of this agent
with its own check. Twice that day a file went over its budget and was split only after lint failed.

| ID | Requirement / rationale | Failure case | Implementation / proof |
|---|---|---|---|
| WEB-BUDGET | Before writing, read the file budgets (lint `max-lines`, with its larger three.js override). A file that would go past its budget is doing two jobs: name the second file and split by job before writing, never by packing lines. The numbers live only in the lint config, so changing one is one edit. | A split chosen after lint fails, or lines packed to fit. | `astro/eslint.config.js` and the figure check's `length` rule; `npm run lint`; `npm run budget:selftest` proves a file one line over each budget still fails |
| WEB-CSS-1 | A shadow a box casts is its own element behind the box (a sibling at the same place, moved down and right), never the box's `::before` with a negative `z-index`: once the box makes a stacking context, that pseudo-element paints over the box's own background. | 27 November 2026: the directory board's hatched shadow covered the board itself. | The site's `ShelfDirectory.tsx` (`.ld-cast` beside `.lib-dir`) |
| WEB-GEN-1 | A generated file in a merge conflict (an index, a lock, a manifest) is never merged by hand: take either side and run its generator, then its check. | 27 November 2026: `blueprints/INDEX.md` conflicted when `main` moved on. | `npm run blueprint:index` then `blueprint:index:check`; the same for any file a script writes |

## Motion and performance

Case: 22 November 2026. The page turn lagged when it landed on the home page's work section or the
lab, because those pages build heavy figures and the turn was painted on the main thread. Juan asked
that this be a top-level rule of this agent: anything that moves, and any figure or graphic, follows it.
Work through [the performance playbook](playbooks/performance.md). Its probes are in `checks/perf/`.

| ID | Requirement / rationale | Failure case | Implementation / proof |
|---|---|---|---|
| WEB-PERF-1 | Animate only `transform` and `opacity`. A shape, a gradient, a shadow or a colour is painted once on its own layer, and the animation moves that layer. Then the compositor plays it on its own thread, so nothing on the main thread can stall it. | The page turn animated `clip-path` polygons and a gradient every frame: landing on home or the lab gave about 5 frames in 2.5 to 3.4 s. Rebuilt with rotated clipping layers that only move, it kept drawing through a 700 ms block of the main thread. | `checks/perf/block.mjs` (exit 1 when the screen shows fewer than 3 new pictures during the block), with the site's `page-curl.ts` and `page-turn.css` are the worked example |
| WEB-PERF-2 | Never put a blurring filter (`drop-shadow`, `blur`) on a layer that moves. Paint the shadow with the layer (`box-shadow`) and let the clip around it cut it. | A `drop-shadow` on the page turn's flap halved its frame rate and pulled it back onto the main thread: 1 picture during the block, 7 without it. | `checks/perf/block.mjs`, with the filter removed by an injected style to find it |
| WEB-PERF-3 | Keep every task under 50 ms while the page lands or an animation plays. Hold it with budgets per page type (home, lab, post, article, tracker, vault) and per figure, set a little above what each measures today, and lower them as work gets cheaper, never raise them. | Landing on /#work ran one 1.5 s task: the six work cards built at once. | `checks/perf/lag.mjs` names the long tasks and the script behind each. The budgets and their CI check are not built yet (proposed). |
| WEB-PERF-4 | Work whose answer never changes is done at the site's build, not in each visitor's browser, and the checks on it run there too. | The work cards worked out their hidden lines and ran their clash checks on every visit: about 0.45 s here before WebGL drew anything. Baked at the build they are 116 KB gzipped and draw the same to 0.13 % of pixels. | The drawing kernel's `bake` and `drawBaked`, the site's `pages/baked/[scene].json.ts`, and a figure module's `ready`, awaited before it mounts |
| WEB-PERF-5 | Build a page's figures one at a time, the one nearest the middle of the window first, with a painted frame between builds. | The same 1.5 s task: ten figures built in one go. Queued, it became tasks of 50 to 300 ms. | The site's `hooks/figureQueue.ts` and `checks/perf/lag.mjs` |
| WEB-PERF-6 | A figure whose build cannot be baked or split is plotted in piece by piece as part of its look, so the reader sees it being drawn instead of an empty box, and each frame does a small share of the work. Under reduced motion the finished drawing shows at once. | The lab still has two figures that each block for about 1 s. | Not built yet: judgment per figure, checked with `lag.mjs` (each frame's share under the budget) |
| WEB-PERF-7 | Measure the old and the new on the same machine and the same built pages, and check the picture as well as the counter. A machine without a GPU gives relative numbers only: never quote its frame rates as the site's. | A first block test counted 8 of 8 new frames for a turn whose layers had zero size: the counter passed a broken picture. | Screenshots of the turn at 25, 50 and 75 % beside the old one, with `smooth.mjs` and `block.mjs` run on both builds |
| WEB-MOTION-1 | A thing that travels farther than the screen (a binder from its shelf to the desk and back) takes the page with it: the page follows over the move's own duration and ease, driven frame by frame, so the thing never leaves the screen. A way back retraces the way there with each ease mirrored. | 27 November 2026: the binder's return scrolled the page smoothly away while the binder rose on the outbound ease; it left the screen and popped back onto its shelf. | The site's `useFollowScroll` (library archive), the `--pp-lib-ease-*-back` tokens, a frame capture of the return (binder on screen in every frame) |

## Text in fixed shapes

Case: 30 November 2026. Long titles were clipped at the end of their binder spines: the spine was a
fixed width and CSS wrapped and cut the title where it ran out. Juan asked for a deterministic kernel
and a check, so a binder is as thick as its title needs and a title has a limit.

| ID | Requirement / rationale | Failure case | Implementation / proof |
|---|---|---|---|
| WEB-TEXT-1 | Text set inside a shape of fixed size (a spine, a tag, a label) is laid out by a kernel from the font's measured advance widths, and the shape grows to fit its text, never the text cut to fit the shape (the same rule as boxes that grow to fit their arrows). The kernel's numbers and the CSS tokens that draw it are compared by a check, and a check in a browser proves nothing is cut at desktop and phone widths. | Titles over three spine lines were cut at the binder's foot at every width. | The site's `spine.ts` (layout and width), `spine-metrics.json` (measured from the loaded font by `npm run library:spines:metrics`), `npm run library:spines` (every title fits, tokens match), `--selftest`, `--url=` (no title cut at 1280 and 390) |
| WEB-TEXT-2 | Text that has to fit has a limit the writer can see before the kernel runs: a title is at most 44 characters and three spine lines, and the check names the title and how many lines it needed. | Five titles of 41 to 60 characters, written before any limit existed. | `TITLE_MAX` and `SPINE.maxLines` in `spine.ts`; the writing deck's title rule says how to shorten one |

## Room lighting and seeded interiors

Case: 9 November 2026 request about flat lighting, monochrome depth and seeded room variety.
These extend the [existing room rules](../tabletop-room/RULES.md).


- **L1 Source before effect:** a key must belong to a window or real fixture; mirror
  the source with architecture. Review source/shadow alignment, not only albedo.
- **L2 Separate roles:** key models form, fill opens shadows, practicals support
  activities, reflections reveal material. A single flat ambient cannot do all four.
- **L3 Protect values:** inspect monochrome first, midtones second and highlights last.
  Keep large walls quieter than small paper/ceramic highlights. A lighting switch
  must restore material, emission, environment and fog state.
- **L4 Bound cost and leaks:** one shadow source, six small halos, no global shader
  patches. Release halo textures/materials and lazy reflection targets on teardown.
- **L5 Deterministic mood:** no time-of-day clock or per-frame random changes; a seed
  replays the same palette, furniture, arrangement and light variant.
- **L6 Prove failures still fail:** actual emitted-state mutations must reject excess
  fill, a second shadow caster, dense fog, disabled glow depth test, detached halos and a key blocked by the window wall.
- **L7 State approximation honestly:** the Canvas path shares signed directional
  shading and material roles, with correct occlusion. It does not simulate WebGL
  shadow maps, PBR reflections, halos or atmospheric scattering.

- **L8 Cutaways preserve lighting:** hiding a structural wall or ceiling for the camera
  must retain its shadow occlusion. The emitted scene check holds blockers across
  both camera modes and rejects a removed blocker.

- **L9 Test material roles separately:** the 11 November correction found nearly black
  furniture despite a passing scene-wide histogram. Keep readable wall, furniture
  and table midtones, with ceilings checked separately at eye level; reserve the darkest values for recesses/contact. Use eroded
  entity-ID masks to measure actual surfaces. Reject crushed furniture and flattened
  walls and ceilings in real-image mutations; retain captured old-render metrics as failed cases.
- **L10 Anchor gradients to the world:** height/front tonal ramps and analytic
  wall/floor contact shading must compose with texture and mapped shadows, stay fixed
  through orbit, and restore through appearance switches. Apply a restrained gain
  in colour. This contact approximation is not SSAO or global illumination.

- **L11 Colour is not emission:** monochrome emission belongs to the semantic
  `light` finish, never a bright neutral token. A white ceiling stays non-emissive.
  Actual ceiling material checks reject an injected emitter in all nine themes.

## Voxel atmosphere

These rules address the user's 2026-11-09 correction: flat illumination and invisible
weather survived the earlier light-colour-only check. Limits live in `policy.json`;
visual claims require images. Authored guidance is unreviewed.

| ID | Requirement / rationale | Failure case | Implementation / proof |
|---|---|---|---|
| VXL-ATM-KEY | When lighting is built, a directional key shall dominate ambient fill, so form remains readable. | Old island ambient intensity 1.8 washed out the composition; excessive-fill fixture. | `scene.ts`; `atmosphere-check.mjs` |
| VXL-ATM-SHADOW | When the GPU scene renders, static solids shall cast/receive a bounded key shadow. | Old renderers had no mapped shadows; missing-caster fixture and shadow ablation. | `scene.ts`, both mesh adapters; GPU pixel difference |
| VXL-ATM-COUPLING | When weather changes, key/fill and haze shall use the same resolved state as precipitation. | A rain label with sunny lighting; clear/rain comparison. | `profile.ts`; CPU and GPU checks |
| VXL-ATM-FOG | When fog is used, its near/far range shall be finite, ordered and camera-relative. | Invalid fog range fixture; far geometry must remain distinguishable. | `scene.ts`; CPU fixture and GPU fog/mist ablation |
| VXL-ATM-WEATHER | When weather is enabled, its declared family shall produce visible particles or mist. | Tiny/absent old weather; hidden-mesh fixture; independent particle ablation. | `weather.ts`, `mist.ts`; CPU and GPU checks |
| VXL-ATM-SNOW-SIZE | Island snow shall stay below 0.12 terrain-voxel units per edge and remain visible without hiding roofs or trees at overview and close zoom. | 2026-11-11 user correction: falling cubes were too large despite the visibility check passing. | Scene-specific `policy.json` size; actual instance-matrix bound, oversized-flake rejection and before/after browser views. |
| VXL-ATM-ROOF | When rain/snow falls, particle centres shall remain above the topmost solid column. | Rain through trees or cave roofs. | topmost field; precipitation/roof sampling |
| VXL-ATM-OFF | When ambient weather is off, it shall disappear without extinguishing local fires/windows. | A weather switch that removes all local light. | CPU weather-off/practical comparison |
| VXL-ATM-MOTION | When time changes, weather shall move; when time repeats, the exact state shall repeat. | Static precipitation, per-frame randomness or streaks tilted against measured drift. | CPU matrices, GPU pixel replay, reduced motion |
| VXL-ATM-GEOMETRY | When atmosphere controls change, generated terrain/props shall stay unchanged. | Changing the scene to make a lighting test pass. | fourteen pinned geometry hashes and unchanged solid buffers |
| VXL-ATM-BUDGET | When a scene is built, shadow resolution, glow sources and point lights shall stay bounded. | Unbounded lights/expensive shadow passes. | `policy.json`; CPU and unchanged frame-budget checks |
| VXL-ATM-PIPELINE | When the controller updates, its actual trace shall match the canonical manifest. | Reversed trace fixture. | `pipeline.json`; CPU check |
| VXL-ATM-PALETTE | When coloured light mixes with materials, the displayed gamut shall stay muted while retaining light/shadow value. | The first actual palette sweep rejected 3.93–6.51% of island pixels under mixed lights. | Material colour response; unchanged generic palette audit. |
| VXL-ATM-PIXELS | When an effect is claimed, removing that effect shall change actual pixels. | Counters pass while no effect is visible; identical-image fixture. | real GPU shadow/glow/fog/particle ablations |
| VXL-ATM-REDUCED | When reduced motion is requested, the scene shall remain frozen until input changes. | Animated precipitation despite reduced motion. | production browser image equality |
| VXL-ATM-PHONE | When the viewport narrows, controls shall fit and the scene shall remain identifiable. | Overflow or unreadably dense weather. | browser layout check plus visual review |
| VXL-ATM-FALLBACK | When WebGL is absent, light/weather controls shall still change the rendered mood. | Flat fallback ignores controls. | forced non-WebGL browser case; mapped shadows explicitly unavailable |

| Catch yourself | Do instead |
|---|---|
| “The light colour changed, so the lighting works.” | Compare actual shadows, lit/unlit faces and night readability. |
| “There are particles in the scene graph.” | Remove only precipitation and measure/inspect the pixel difference. |
| “Glow means bloom on everything.” | Attach emission and falloff to actual windows, fires, cauldrons and lava. |
| “Rain can ignore roofs because it is decorative.” | Use the actual topmost solid field. |
| “A bright ambient term fixes a dark scene.” | Balance key/fill and practical sources; inspect the phone image. |
| “The screenshot passed, so the playbook is approved.” | Keep mechanical evidence and unreviewed visual judgment distinct. |
