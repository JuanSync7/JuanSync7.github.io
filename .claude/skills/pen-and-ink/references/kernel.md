# Kernel index: read this, not the code under it

One entry point: `from kernel import Scene, Iso, geom, detail, shade`. Pure Python 3.6+, no packages. No colour is
written in the code: it comes from `palette.json` or the palette a Scene is given. Every call
is a function of its inputs and the scene's seed (R-AGT-17).

**Coordinates.** World units (pick a scale, such as half a millimetre). +X runs down-right, +Y down-left, +Z up. The
viewer sees faces whose normal points toward +X, +Y or +Z. A plane is `(axis, level)`: `("x", 465)` is the face
x = 465 looking toward +X, with plane points `(u, v) = (y, z)`. For `"y"` it is `(x, z)`, for `"z"` it is `(x, y)`.

## Scene: the calls a drawing makes

| Call | What it does | Gotcha |
|---|---|---|
| `Scene(iso=None, light=shade.LIGHT, palette=None, seed=7, key=None, subject=None, fall=0.35, ao=0.1)` | a drawing with a 2:1 camera, one light and one palette; `key` places the key light at a world point aimed at `subject` | place the key (R-INK-16): every face then takes its gradient from it, centred so the face keeps its tone, and `grad` is no longer used; `fall` is how strongly the tone changes with distance from the key (the server uses 1.0) |
| `s.P(x, y, z)`, `s.W(points3)` | screen point(s) of world point(s) | |
| `s.body(name, plan, z0, z1, edges)` | declares a solid by its plan; its top becomes a fastener host | `edges` is `bevel`, `round` or `sharp:<reason>`; marks *silhouette* and *edges* |
| `s.layer(body, plan, z0, z1)` | declares a layer of a body (board, backplate) | draw it on the body's plan: H5 compares them |
| `s.host(name, axis, level, outline, holes=())` | declares a flat surface fasteners may sit on | a frame round a sunken deck is the frame's outline with the deck as a hole |
| `s.bevel(outer, inner, edge_ids, z_low, z_high)` | sloped faces on the listed edges, each hatched by its own tone | edge i runs outer[i] to outer[i+1]; bevel only edges that face the viewer |
| `s.prism(plan, z0, z1)` | a raised block: visible side facets hatched by tone, then its top | marks *planes* |
| `s.recess(plan, z_top, z_floor)` | a sunken floor and the inner walls the viewer sees, darker at their foot | draw the rim's top after it; marks *planes* and *contact* |
| `s.hatch(p0, a, b, t, grad=0, gap=(1.5, 1.5), cross=True)` | strokes along world vector a, stepped along b, at tone t | collect, then `s.flush(clip)`; `grad` darkens toward b; the larger gap goes on the lit edge |
| `s.tone(normal)` | the tone of a face from its world normal | use it for every face: never type a spacing |
| `s.contour(cx, cy, r, z0, z1, a0, a1, outward=True, gap=1.2)` | strokes round a vertical cylinder or inside a ring, each by its own tone | angles in radians; `outward=False` for a well's wall |
| `s.flush(clip=None)` | every pending hatch group as SVG, inside the clip url | call once per face or group of faces |
| `s.opening(axis, level, outline, depth, occlusion=0.3, back=None)` | a hole: dark back, the inner walls that face the viewer hatched by tone plus occlusion | `back(clip_url)` may return what shows behind (fins) |
| `s.socket(axis, level, outline, tongue, depth=7, setback=3)` | a connector socket: opening plus a tongue set back inside, with contacts | keep it shallow or the walls fill the hole |
| `s.tube(path3, radius=5.5)` | a round tube: shadow, outline from one side, shading, highlight | pass world points; repeated points are dropped |
| `s.fastener(host, at, r=3.6)` | a screw seated on its host: countersink, shadow, head, slot | raises `ValueError` when it would float or overhang an edge |
| `s.teeth(axis, level, u0, u1, v0, v1, pitch=4.4, w=2.4)` | a row of dark contacts | widen pitch and w until they read at the drawing's size |
| `s.ground_shadow(p0, a, b, near=0.78, far=0.2, along=0.45)` | a cast shadow lighter than the face that casts it: fine, close strokes along a, darkest at the contact, a finer second direction only near it, lighter by `along` from a's start to its end, both ends graded in length and shade (R-INK-22) | b points away from the object; start p0 on the contact line, not off it |
| `s.ink(t)`, `s.paper`, `s.outline`, `s.deep` | the palette's stroke colour at tone t, and its named inks | never type a colour: take it from here |
| `s.poly`, `s.line`, `s.lines`, `s.clip`, `s.group`, `s.add` | raw shapes and grouping | a raw shape carries no pass and no tone: prefer the calls above |
| `s.svg(label, wobble=1.3)` | the finished SVG, view box fitted, passes recorded | `wobble=0` for a clean CAD line |

## The modules

| Call | What it gives |
|---|---|
| `shade.tone`, `shade.spacing`, `shade.width`, `shade.shade_tuple` | tone from a normal, then spacing, stroke half-width and stroke colour from a tone |
| `shade.LIGHT`, `T_MIN`, `T_CROSS`, `DEFAULT_PALETTE` | the default light, the bare and cross-hatch thresholds, the default inks |
| `palette.json` | the default inks: `strong` (outlines, deepest strokes), `soft` (lightest strokes), `deep` (holes), `outline`, `paper`. The kernel's code holds no colour, so a site can bake in its tokens |
| `geom.chamfered_rect(L, H, c)`, `geom.offset(poly, d)` | a plan with cut corners; an inset (one distance, or one per edge) |
| `geom.inside(pt, poly, margin)`, `geom.rounded_slot(...)`, `geom.area(poly)` | point tests, slot outlines, signed area |
| `detail.level_for(request)`, `detail.LEVELS`, `detail.missing(level, passes)` | the level a request asks for, what each level needs, what a drawing lacks |
| `Iso(scale, origin)`, `faces_viewer(normal)` | the camera; whether a face is seen |
