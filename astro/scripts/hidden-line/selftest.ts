// Proves each hidden-line check still catches the fault it is for (a planted fixture each), and
// passes a sound scene. Run after any change to the checks or the cull.
//   npm run hidden-line:selftest
import { bake } from '../../src/figures/kit/drawing/monodraw';
import { Sketch } from '../../src/figures/kit/drawing/monoline';
import { inked, leakIssues } from '../../src/figures/kit/hiddencheck';
import { cullBaked } from '../../src/figures/kit/hiddencull';
import type { HiddenScene } from '../../src/figures/kit/hiddenline';
import { shipScene, spanOf } from '../../src/figures/kit/hiddenship';
import { LOOK, type Frame } from '../../src/figures/kit/hiddenview';
import { buildSpec, frameOf, moveSpec, type Spec } from '../../src/figures/kit/hidden-parts/index.ts';
import { cable } from '../../src/figures/kit/drawing/cable';
import { reveal } from '../../src/figures/kit/drawing/monodraw';
import { PX } from '../../src/figures/kit/expbase';
import type { Composed } from '../../src/figures/kit/hiddencompose';
import { seenIssues } from '../../src/figures/kit/hiddenseen';
import garmr from '../../src/figures/kit/radar/2026-12-09-garmr';
import { radarIssues } from './radar';
import { sourceIssues, type Files } from './source';

const FRAME: Frame = [0, -0.05, 0, 2, 1.5, 2];
const floor = (k: Sketch): void => k.object('floor', () => k.box(0, -0.05, 0, 2, 0, 2));
const scene = (build: (k: Sketch) => void, more: Partial<HiddenScene> = {}): HiddenScene => ({
  build,
  frame: FRAME,
  figure: 'fixture',
  plates: true,
  px: [260, 1400],
  ...more,
});

/** [name, scene, the words a finding must hold, or null for a sound scene]. */
const scenes: [string, HiddenScene, string | null][] = [
  ['a sound scene: a crate on the floor, a label a hair proud', scene((k) => (floor(k), k.object('crate', () => k.box(0.5, 0, 0.5, 1, 0.4, 1)), k.rect('z', 1.001, 0.6, 0.1, 0.9, 0.3))), null], // prettier-ignore
  ['two parts standing inside each other', scene((k) => (floor(k), k.object('a', () => k.box(0.5, 0, 0.5, 1, 0.4, 1)), k.object('b', () => k.box(0.9, 0, 0.5, 1.3, 0.4, 1)))), 'inside each other'], // prettier-ignore
  ['a part outside the frame', scene((k) => (floor(k), k.object('crate', () => k.box(1.8, 0, 1.8, 2.3, 0.4, 2.3)))), 'outside the frame'], // prettier-ignore
  ['a frame deeper than the camera reaches', scene(floor, { frame: [0, -0.05, 0, 60, 1.5, 60] }), 'near or far plane'],
  ['a label sunk 2 mm into its face', scene((k) => (floor(k), k.object('crate', () => k.box(0.5, 0, 0.5, 1, 0.4, 1)), k.rect('z', 0.998, 0.6, 0.1, 0.9, 0.3))), 'sunk'], // prettier-ignore
  ['a moving panel 6 mm in front of a wall line', scene((k) => (floor(k), k.object('wall', () => k.box(0.2, 0, 0.4, 1.6, 1.2, 0.5)), k.line([[0.4, 0.6, 0.5005], [1.4, 0.6, 0.5005]]), k.moving('panel', [0.9, 0.6, 0.506], () => k.box(-0.6, -0.3, 0, 0.6, 0.3, 0.004)))), 'show through'], // prettier-ignore
  ['a moving part that slides out of the frame', scene((k) => (floor(k), k.moving('cart', [1, 0, 1], () => k.box(-0.2, 0, -0.2, 0.2, 0.3, 0.2))), { move: (d, t) => d.moving.get('cart')?.position.set(1 + t, 0, 1), cycle: 2 }), 'in motion'], // prettier-ignore
];

let bad = 0;
const report = (ok: boolean, name: string, got: string): void => {
  if (!ok) bad++;
  console.log(`hidden-line selftest: ${ok ? 'ok' : 'FAILED'} - ${name}${ok ? '' : ` (got: ${got || 'nothing'})`}`);
};
for (const [name, s, want] of scenes) {
  const got = shipScene(s).findings.join(' | ');
  report(want === null ? got === '' : got.includes(want), name, got);
}

// The frame check on a loop's wrap (the owner, 11 December 2026: "it should not suddenly restart"): a cart that
// rolls out and back passes; one that rolls out and starts again, a mark drawn in and never out, and a part
// there at the end and gone at the start are each caught.
{
  const cart = (k: Sketch): void => (
    floor(k),
    k.moving('cart', [0.6, 0, 1], () => k.box(-0.2, 0, -0.2, 0.2, 0.3, 0.2))
  );
  const mark = (k: Sketch): void => (floor(k), k.moving('mark', [1, 0.001, 1], () => [0, 1, 2, 3].forEach((i) => k.line([[-0.4, 0, i * 0.1], [0.4, 0, i * 0.1]])))); // prettier-ignore
  const out = (t: number): number => Math.sin((Math.PI * t) / 4) ** 2;
  const loops: [string, HiddenScene, string | null][] = [
    ['a cart that rolls out and back, its loop closed', scene(cart, { move: (d, t) => d.moving.get('cart')?.position.set(0.6 + 0.8 * out(t), 0, 1), cycle: 4, loop: 4 }), null], // prettier-ignore
    ['a cart that rolls out and starts again', scene(cart, { move: (d, t) => d.moving.get('cart')?.position.set(0.6 + 0.2 * (t % 4), 0, 1), cycle: 4, loop: 4 }), 'across the wrap'], // prettier-ignore
    ['a mark drawn in and never drawn out', scene(mark, { move: (d, t) => { const g = d.moving.get('mark'); if (g) reveal(g, (t % 4) / 4); }, cycle: 4, loop: 4 }), 'appear or go across the wrap'], // prettier-ignore
    ['a part there at the end and gone at the start', scene(cart, { move: (d, t) => { const g = d.moving.get('cart'); if (g) g.visible = t % 4 > 1; }, cycle: 4, loop: 4 }), 'one side of the wrap'], // prettier-ignore
  ];
  for (const [name, s, want] of loops) {
    const got = shipScene(s).findings.join(' | ');
    report(want === null ? got === '' : got.includes(want), name, got);
  }
}

// The cull: a thin board's back edges show through its top in a plain bake, and none do after it.
{
  const k = new Sketch();
  floor(k);
  k.object('board', () => k.box(0.4, 0.5, 0.4, 1.6, 0.512, 1.6));
  const plain = bake(k, LOOK);
  const span = spanOf(FRAME);
  const [px, step] = [span / 260, span / 1400 / 2];
  const { baked, field } = cullBaked(plain, step);
  const before = leakIssues('still', [{ layer: plain.root, at: [0, 0, 0] }], field, px, step, new Set());
  const after = leakIssues(
    'still',
    [{ layer: baked.root, at: [0, 0, 0] }],
    field,
    px,
    step,
    inked([{ layer: baked.root, at: [0, 0, 0] }], [field], px),
  );
  report(before.length > 0, 'a plain bake of a 12 mm board shows its back edges through its top', before.join(''));
  report(after.length === 0, 'the cull hides every one of them', after.join(''));
}

// The build mechanics, on planted sources.
const sound: Files = new Map([
  ['figures/kit/hiddenline.ts', "import { x } from './scene';"],
  ['figures/kit/scene.ts', 'export const x = 1;'],
  ['figures/room.ts', "import { Sketch } from './kit/draft';\nexport const ready = 1; drawBaked(b); frameCamera(c);"],
  ['pages/baked/[scene].json.ts', 'HIDDEN; shipScene(s);'],
]);
const planted: [string, (f: Files) => void, Set<string>, string | null][] = [
  ['sound mechanics', () => undefined, new Set(['room']), null],
  ['a figure drawing with the pen outside the registry', () => undefined, new Set(), 'not in kit/hiddenline.ts'],
  ['a figure that does not export ready', (f) => f.set('figures/room.ts', "import { Sketch } from './kit/draft';\ndrawBaked(b); frameCamera(c);"), new Set(['room']), 'does not export ready'], // prettier-ignore
  ['a figure that builds its lines in the browser', (f) => f.set('figures/room.ts', "import { Sketch } from './kit/draft';\nexport const ready = 1; frameCamera(c);"), new Set(['room']), 'does not draw the baked numbers'], // prettier-ignore
  ['a figure that frames its camera its own way', (f) => f.set('figures/room.ts', "import { Sketch } from './kit/draft';\nexport const ready = 1; drawBaked(b);"), new Set(['room']), 'frames its camera its own way'], // prettier-ignore
  [
    'a bake that skips the checks',
    (f) => f.set('pages/baked/[scene].json.ts', 'bake(k)'),
    new Set(['room']),
    'through shipScene',
  ],
  [
    'a drawing baked with the pen outside shipScene',
    (f) => f.set('figures/kit/cards/game.ts', "import { bake, type Baked } from '../drawing/monodraw';"),
    new Set(['room']),
    'outside shipScene',
  ],
  [
    'a page that bakes through the re-export',
    (f) => f.set('pages/games/plant.json.ts', "import { bake } from '../../figures/kit/draft';"),
    new Set(['room']),
    'outside shipScene',
  ],
  [
    'a scene file with EdgesGeometry',
    (f) => f.set('figures/kit/scene.ts', 'new EdgesGeometry(g)'),
    new Set(['room']),
    'EdgesGeometry',
  ],
  [
    'a scene file with a light',
    (f) => f.set('figures/kit/scene.ts', 'new DirectionalLight()'),
    new Set(['room']),
    'a light',
  ],
  [
    'a scene file with a see-through line',
    (f) => f.set('figures/kit/scene.ts', '{ transparent: true }'),
    new Set(['room']),
    'see-through',
  ],
];
for (const [name, plant, registered, want] of planted) {
  const files: Files = new Map(sound);
  plant(files);
  const got = sourceIssues(files, registered).join(' | ');
  report(want === null ? got === '' : got.includes(want), name, got);
}
// The radar scenes' registry, on planted folders: each scene file listed once, under its own name.
{
  const a = { id: '2026-12-09-garmr' };
  const b = { id: '2026-12-10-rivet' };
  const sound = new Map<string, unknown>([['index.ts', undefined], ['list.ts', undefined], ['2026-12-09-garmr.ts', a], ['2026-12-10-rivet.ts', b]]); // prettier-ignore
  const radar: [string, Map<string, unknown>, unknown[], string | null][] = [
    ['sound radar scenes', sound, [a, b], null],
    ['a radar scene file not in list.ts', sound, [a], 'neither baked nor checked'],
    ['a radar scene whose id is not its file name', new Map([...sound, ['2026-12-10-rivet.ts', { id: '2026-12-10-weld' }]]), [a, b], "id is not its file's name"], // prettier-ignore
    ['a radar scene file not named by a piece id', new Map([...sound, ['garmr.ts', a]]), [a, b], 'not named by a radar piece'], // prettier-ignore
    ['list.ts listing a scene twice', sound, [a, b, a], 'two scenes with one id'],
    ['list.ts listing a scene from no scene file', sound, [a, b, { id: '2026-12-11-gone' }], 'no scene file'],
  ];
  for (const [name, files, listed, want] of radar) {
    const got = radarIssues(files, listed).join(' | ');
    report(want === null ? got === '' : got.includes(want), name, got);
  }
}
// What a composed scene shows at rest, on garmr and two plants: the hold not yet risen at 0.8 s, and the
// provider stood behind the budget column, which is taller.
{
  const as = (spec: Spec): Composed => ({
    id: spec.id,
    spec,
    findings: [],
    frame: frameOf(spec),
    build: (k) => buildSpec(k, spec, { cable: (run) => void cable(k, { ...run, px: PX }) }),
    move: (d, t) => moveSpec(d.moving, spec, t, reveal),
  });
  const edit = (change: (s: Spec) => void): Composed => {
    const s = structuredClone(garmr.spec);
    change(s);
    return as(s);
  };
  const seen: [string, Composed, string | null][] = [
    ['garmr at rest', garmr, null],
    ['a hot piece not yet drawn at 0.8 s', edit((s) => void (s.hot = 'ledger.entry')), 'of the hot ledger.entry'], // prettier-ignore
    ['a low part behind a tall one', edit((s) => { const p = s.parts.find((x) => x.id === 'provider'); if (p) p.at = [0.7, 0.2]; }), 'of provider'], // prettier-ignore
  ];
  for (const [name, scene, want] of seen) {
    const got = seenIssues(scene).join(' | ');
    report(want === null ? got === '' : got.includes(want), name, got);
  }
}
process.exit(bad ? 1 : 0);
