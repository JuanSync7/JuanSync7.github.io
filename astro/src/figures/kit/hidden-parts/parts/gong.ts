// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act, rides, turns } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';
import type { Pen, Tier, V3 } from '../pen.ts';

/** A studio tam-tam in its floor frame, with a clockwork beater that strikes it when its time comes. */

/** The posts' centres (x, ±), the top beam's lowest and highest y, and half the feet's depth (z). */
const [PX, B0, B1, FZ] = [0.66, 1.52, 1.6, 0.46];
/** The gong's centre height, radius and half thickness. */
const [CY, R, T] = [0.85, 0.48, 0.025];
/** The beater: its pivot, the arm's length, how far it is drawn back (radians) and its head's radius. */
const PIVOT: V3 = [0.4, 1.26, 0.125];
const [L, BACK, HEAD] = [0.62, 0.85, 0.09];
/** The clock's centre and radius, on top of the beam over the beater's post. */
const [CX, CC, CR] = [0.6, 1.74, 0.13];

const round = (cx: number, cy: number, r: number, n: number): [number, number][] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 2 * Math.PI;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });

/** The gong on its two cords, drawn about the point under the beam it sways from. */
const gong = (k: Pen): void => {
  const y = CY - B0;
  for (const s of [-1, 1]) k.tube([[s * 0.24, 0, 0], [s * 0.2, y + R - 0.045, 0]], 0.008); // prettier-ignore
  k.slab(round(0, y, R, 36), -T, T);
  for (const r of [0.43, 0.3]) k.circle([0, y, T + 0.001], r, 'z', 'soft', 36);
  k.slab(round(0, y, 0.12, 20), T, T + 0.03);
  k.circle([0, y, T + 0.031], 0.06, 'z', 'soft', 20);
};

/** The note tied flat along the beater's arm: a card with two lines of writing, facing out from the arm. */
const note = (k: Pen, tier: Tier, text: Tier): void => {
  k.at([0, 0, 0], 0, () => {
    k.box(-0.11, -0.43, 0.022, 0.11, -0.17, 0.03, { tier });
    for (const [y, x] of [[-0.26, 0.075], [-0.34, 0.035]] as const) k.line([[-0.075, y, 0.031], [x, y, 0.031]], text); // prettier-ignore
  }, -BACK); // prettier-ignore
};

export const cueGong = definePart({
  id: 'cue-gong',
  name: 'Studio gong with a clockwork beater',
  depicts:
    'A studio tam-tam 96 cm across with a raised centre, hung by two cords in a 1.6 m floor frame on two wide feet, with a felt beater on a 62 cm arm that the clock above the frame lets fall, and a note card tied along the arm. The beater swings into the gong’s face and the gong sways on its cords',
  labels: ['gong', 'tam-tam', 'strike', 'wake', 'wake-up call', 'alarm', 'clock', 'cue', 'signal', 'studio', 'percussion', 'beater'], // prettier-ignore
  category: 'machine',
  stands: 'floor',
  front: 'z',
  from: '2026-12-30-croncierge',
  box: () => [
    -PX - 0.08,
    0,
    -FZ,
    PX + 0.08,
    CC + CR,
    PIVOT[2] + L * Math.sin(BACK) + HEAD * (Math.cos(BACK) + Math.sin(BACK)),
  ],
  foot: () => [-PX - 0.08, -FZ, PX + 0.08, FZ],
  movers: () => {
    const falls = act('swing', 'turnX', [0, BACK], 'its pivot on the bracket off the post');
    return [
      { name: 'gong', pivot: [0, B0, 0], does: [act('swing', 'turnX', [-0.2, 0.2], 'its two cords from the top beam')], means: 'the gong on its cords: turnX 0 hangs still, positive sways away from the beater' }, // prettier-ignore
      { name: 'beater', pivot: PIVOT, does: [falls], means: `the beater: turnX 0 is drawn back, ${BACK} has fallen onto the gong’s face` }, // prettier-ignore
      { name: 'note', pivot: PIVOT, does: [rides({ ...falls, by: 'the arm it is tied along' }, 'beater')], means: 'the note card tied along the beater’s arm: swings with it (the same turnX)' }, // prettier-ignore
      { name: 'hand', pivot: [CX, CC, 0.06], does: [turns('spin', 'turnZ', 2 * Math.PI, 'the clock’s centre arbor')], means: 'the clock’s hand: one turn a period' }, // prettier-ignore
    ];
  },
  hot: ['note'],
  build(k, _p, o) {
    const [hx, hy] = [PIVOT[0], PIVOT[1]];
    k.object('body', () => {
      for (const s of [-1, 1]) {
        k.box(s * PX - 0.08, 0, -FZ, s * PX + 0.08, 0.06, FZ);
        k.box(s * PX - 0.04, 0.06, -0.04, s * PX + 0.04, B0, 0.04);
      }
      k.box(-PX + 0.04, 0.16, -0.025, PX - 0.04, 0.22, 0.025);
      k.box(-PX - 0.08, B0, -0.05, PX + 0.08, B1, 0.05);
      // The bracket that carries the beater's pivot out in front of the gong.
      k.box(PX - 0.035, hy - 0.02, 0.04, PX + 0.035, hy + 0.02, 0.108);
      k.box(hx - 0.03, hy - 0.015, 0.078, PX - 0.035, hy + 0.015, 0.108);
      // The clock that lets the beater fall: its foot, case, dial and four hour marks.
      k.box(CX - 0.07, B1, -0.05, CX + 0.07, CC - CR + 0.006, 0.05);
      k.slab(round(CX, CC, CR, 24), -0.05, 0.05);
      k.circle([CX, CC, 0.051], CR - 0.025, 'z', 'soft', 24);
      for (let i = 0; i < 4; i++) {
        const [c, s] = [Math.cos((i * Math.PI) / 2), Math.sin((i * Math.PI) / 2)];
        k.line([[CX + c * 0.075, CC + s * 0.075, 0.052], [CX + c * 0.105, CC + s * 0.105, 0.052]], 'edge'); // prettier-ignore
      }
    });
    k.moving('gong', [0, B0, 0], () => gong(k));
    k.moving('beater', PIVOT, () => {
      // Drawn hanging straight down in a frame tipped back, so its solid stays as thin as the arm is.
      k.at([0, 0, 0], 0, () => {
        k.tube([[0, 0, 0], [0, -L, 0]], 0.014);
        // A drum of felt on the pivot's axis, so its outline is true at every angle of the swing.
        k.at([0, -L, 0], 0, () => k.cyl(0, -0.07, 0, HEAD, 0.14), 0, Math.PI / 2);
      }, -BACK); // prettier-ignore
    });
    k.moving('hand', [CX, CC, 0.06], () => {
      k.box(-0.008, -0.02, -0.004, 0.008, 0.095, 0.002);
    });
    // The note: the accent, not the beater or the gong.
    k.moving('note', PIVOT, () => note(k, toneOf(o, 'note'), toneOf(o, 'note', 'soft')));
  },
});
