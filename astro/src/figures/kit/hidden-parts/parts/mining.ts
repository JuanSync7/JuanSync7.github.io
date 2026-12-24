// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';
import type { Pen, Tier } from '../pen.ts';

/** A mine gallery: the canary's cage hung from a timber set, and the side-tipping skip on its track. */

/** The props' half-spacing (z), their radius and height, and the cap's half-length and top. */
const [PZ, PR, PH, CZ, CT] = [0.55, 0.07, 1.6, 0.7, 1.74];
/** The cage's radius, its tray's underside, where its bars end and its dome's top, and the perch's height. */
const [GR, G0, G1, G2, PERCH] = [0.18, 0.98, 1.38, 1.5, 1.17];
/** Where the safety lamp hangs along the cap (z), and the height of its base. */
const [LZ, LY] = [-0.3, 1.3];

/** The canary about its perch: body, head, beak and tail, facing +x. Upright it sits on the perch. */
const bird = (k: Pen, tier: Tier): void => {
  k.ball(0, 0.052, 0, 0.046, { tier });
  k.ball(0.05, 0.108, 0, 0.03, { tier });
  k.slab([[-0.035, 0.05], [-0.15, 0.022], [-0.15, 0.04], [-0.03, 0.08]], -0.012, 0.012, { tier }); // prettier-ignore
  k.line([[0.078, 0.112, 0], [0.1, 0.104, 0], [0.078, 0.098, 0]], tier); // prettier-ignore
};

export const canaryCage = definePart({
  id: 'canary-cage',
  name: 'Canary cage on a pit-prop set',
  depicts:
    'A timber set as holds the roof of a mine gallery, 1.76 m high: two round pit props 1.1 m apart with a squared cap across them and a wedge at each end. From the cap hangs a round wire canary cage, 36 cm across with a domed top, a tray and a perch, and beside it a miner’s safety lamp. The canary sits on the perch while the air is good and drops from it when it is not, so the bird is the test that can fail',
  labels: ['canary', 'test', 'tests that can fail', 'mutation testing', 'sentinel', 'detector', 'early warning', 'vacuous test', 'test theater', 'proof it fails', 'mine', 'pit prop', 'gallery'], // prettier-ignore
  category: 'machine',
  stands: 'floor',
  front: 'x',
  from: '2026-12-17-mutaprobe',
  box: () => [-GR, 0, -CZ, GR, CT + 0.02, CZ],
  foot: () => [-0.09, -CZ, 0.09, CZ],
  movers: () => [
    { name: 'bird', pivot: [0, PERCH, 0], does: [act('swing', 'turnZ', [0, Math.PI], 'its grip on the perch')], means: 'the canary: turnZ 0 upright on its perch, 3.14 dropped, hanging under it' }, // prettier-ignore
  ],
  hot: ['bird'],
  build(k, _p, o) {
    k.object('set', () => {
      for (const z of [-PZ, PZ]) {
        k.cyl(0, 0, z, PR, PH);
        k.circle([0, 0.5, z], PR + 0.004, 'y', 'faint', 24);
        k.circle([0, 1.1, z], PR + 0.004, 'y', 'faint', 24);
      }
      k.box(-0.08, PH, -CZ, 0.08, CT, CZ);
      // The wedges driven between cap and roof, and the grain along the cap's face.
      for (const s of [-1, 1]) k.box(-0.05, CT, s * PZ - 0.07, 0.05, CT + 0.02, s * PZ + 0.07);
      k.line([[0.081, PH + 0.07, -CZ + 0.05], [0.081, PH + 0.07, CZ - 0.05]], 'faint'); // prettier-ignore
    });
    k.object('lamp', () => {
      k.tube([[0, PH, LZ], [0, LY + 0.2, LZ]], 0.004); // prettier-ignore
      k.cyl(0, LY, LZ, 0.045, 0.05);
      k.cyl(0, LY + 0.05, LZ, 0.03, 0.09);
      k.cyl(0, LY + 0.14, LZ, 0.038, 0.06, { r2: 0.012 });
      for (const y of [0.075, 0.095, 0.115]) k.circle([0, LY + y, LZ], 0.034, 'y', 'faint', 16);
    });
    k.object('cage', () => {
      k.tube([[0, PH, 0], [0, G2 + 0.03, 0]], 0.004); // prettier-ignore
      k.cyl(0, G2, 0, 0.025, 0.03);
      k.cyl(0, G0, 0, GR, 0.025);
      k.tube([[0, PERCH, -GR + 0.01], [0, PERCH, GR - 0.01]], 0.006); // prettier-ignore
      // The wires: twelve bars from the tray to the hoop, each bent on over the dome to the cap.
      k.circle([0, G1, 0], GR, 'y', 'soft', 24);
      k.circle([0, G0 + 0.2, 0], GR, 'y', 'faint', 24);
      for (let i = 0; i < 12; i++) {
        const [c, s] = [Math.cos((i * Math.PI) / 6 + 0.26), Math.sin((i * Math.PI) / 6 + 0.26)];
        k.line([[c * GR, G0 + 0.026, s * GR], [c * GR, G1, s * GR], [c * 0.12, G1 + 0.08, s * 0.12], [c * 0.026, G2, s * 0.026]], 'soft'); // prettier-ignore
      }
    });
    // The canary, the accent: its own mover about the perch, so it can drop.
    k.moving('bird', [0, PERCH, 0], () => bird(k, toneOf(o, 'bird')), { union: true });
  },
});

/** The track: the rails' half-gauge, their top, and the track's half-length. The wheels' radius and their z. */
const [RG, RT, TZ, WR, WZ] = [0.3, 0.11, 0.8, 0.14, 0.35];
/** The frame's top, its half-length, and the trunnion the body tips about (y). */
const [FT, FZ, TY] = [0.34, 0.62, 0.64];
/** The body about its trunnion: a V trough, 90 cm across the top. */
const TROUGH: [number, number][] = [[-0.45, 0.27], [0.45, 0.27], [0.11, -0.25], [-0.11, -0.25]]; // prettier-ignore
const BZ = 0.52;

export const tippingSkip = definePart({
  id: 'tipping-skip',
  name: 'Side-tipping mine skip on its track',
  depicts:
    'A side-tipping skip wagon, as runs on the narrow-gauge track of a mine or a quarry, on 1.6 m of track: two rails on five timber sleepers, a steel frame on four flanged wheels, a triangular stand at each end, and between the stands a V-shaped body 104 cm long hung on trunnions. The body stands upright to be filled and is tipped over sideways to empty its load',
  labels: ['skip', 'mine wagon', 'tipper', 'tip out', 'dump', 'payload', 'the change', 'diff', 'planted fault', 'mutation', 'spoil', 'mine', 'quarry', 'narrow gauge', 'track'], // prettier-ignore
  category: 'freight',
  stands: 'floor',
  front: 'any',
  from: '2026-12-17-mutaprobe',
  box: () => [-0.45, 0, -TZ, 0.45, TY + 0.04, TZ],
  foot: () => [-0.45, -TZ, 0.45, TZ],
  movers: () => [
    { name: 'tub', pivot: [0, TY, 0], does: [act('swing', 'turnZ', [-0.6, 0], 'its trunnions on the stands')], reach: [-0.46, 0.36, -BZ, 0.56, 1.14, BZ], means: 'the body on its trunnions: turnZ 0 upright, −0.6 tipped over toward +x' }, // prettier-ignore
  ],
  build(k) {
    k.object('track', () => {
      for (const z of [-0.68, -0.34, 0, 0.34, 0.68]) k.box(-0.45, 0, z - 0.06, 0.45, 0.05, z + 0.06);
      for (const s of [-1, 1]) k.box(s * RG - 0.018, 0.05, -TZ, s * RG + 0.018, RT, TZ);
    });
    k.object('frame', () => {
      k.box(-0.24, FT - 0.07, -FZ, 0.24, FT, FZ);
      for (const z of [-WZ, WZ]) {
        k.tube([[-RG + 0.03, RT + WR, z], [RG - 0.03, RT + WR, z]], 0.02); // prettier-ignore
        for (const s of [-1, 1]) {
          k.at([s * RG - 0.02, RT + WR, z], 0, () => k.cyl(0, 0, 0, WR, 0.04, { n: 20 }), 0, -Math.PI / 2);
          k.circle([s * RG + 0.021, RT + WR, z], 0.05, 'x', 'soft', 12);
        }
      }
      // The stand at each end, with the trunnion's bearing on its outer face.
      for (const s of [-1, 1]) {
        k.slab([[-0.2, FT], [0.2, FT], [0.035, TY + 0.04], [-0.035, TY + 0.04]], s * 0.6 - 0.02, s * 0.6 + 0.02); // prettier-ignore
        k.circle([0, TY, s * 0.621], 0.025, 'z', 'soft', 12);
      }
    });
    k.moving('tub', [0, TY, 0], () => {
      k.slab(TROUGH, -BZ, BZ);
      // Its open mouth, the fold of the V on each end, and the rib along each side.
      k.rect('y', 0.271, -0.41, -BZ + 0.04, 0.41, BZ - 0.04, 'soft');
      for (const s of [-1, 1]) {
        k.line([[-0.36, 0.2, s * (BZ + 0.001)], [0.36, 0.2, s * (BZ + 0.001)]], 'faint'); // prettier-ignore
        k.line([[0, 0.2, s * (BZ + 0.001)], [0, -0.2, s * (BZ + 0.001)]], 'faint'); // prettier-ignore
      }
    });
  },
});
