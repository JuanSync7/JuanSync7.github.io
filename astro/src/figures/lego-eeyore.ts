import { Group, OrthographicCamera } from 'three';
import { defineThreeFigure } from './defineThree';
import { isometric } from './kit/camera';
import { clear } from './kit/draw';
import { EEYORE, eeyoreQueue } from './kit/legoeeyore';
import { mustHold } from './kit/legocheck';
import { legoFlat } from './kit/legoflat';
import { LEGO_STANDS } from './kit/legomodels';
import { dockAt, finishedAt, liftAt, loopOf, type Timeline } from './kit/legoplay';
import { legoLight, legoModel, type LegoModel } from './kit/legoscene';
import type { Piece } from './kit/legoset';
import { build } from './kit/legoswap';

/** Eeyore built in LEGO (536 pieces in his classic Winnie-the-Pooh slumped sitting pose on a
 *  143-piece meadow display base with a blooming thistle): seated rump, outstretched hind legs with
 *  upturned dark hoof soles, planted front legs framing his plump lavender-mauve stitched belly,
 *  three-tier periwinkle coat diffusion (`worldIndigo` -> `worldPeriwinkle` -> `worldMist`),
 *  shaggy black yarn mane, tall oblong head with half-hooded white-and-black eyes above a bulbous
 *  rosy-fawn snout, 8-stud spoon-shaped floppy ears with dusty-orchid hollows, and his nailed-on
 *  tail trailing a 6-stud rose-pink butterfly bow onto the ground. */

const SCALE = 0.43;
/** The time a still rests at (the frame loop reaches it in steps, so compare with a tolerance). */
const REST = 1.2;
/** Where the loop opens: seated haunches, legs, and plump mauve belly are down, chest cascading in. */
const OPEN = 8.4;
/** Front-left three-quarter hero angle showing the soulful eyes, bulbous snout, belly, and ears. */
const FACE = 1.92;
/** Seconds per piece during the cascading build wave (~19 pieces/s, ~10 pieces in flight at once). */
const PER = 0.05;
const T = { hold: 5.5, tear: 8.5, rest: 2.2, press: 0.5, lift: 0.65, drop: 5.8 };

interface State {
  model: LegoModel;
  pieces: Piece[];
  turn: Group;
  time: Timeline;
  size: number;
}

export default defineThreeFigure<State>({
  id: 'lego-eeyore',
  title: 'LEGO Eeyore',
  alt: 'A 540-piece LEGO Eeyore in his slumped sitting Winnie-the-Pooh pose, whose head, floppy spoon ears, and ribbon-bow tail build separately on the display apron before arcing onto their hinges.',
  idea: 'Organic character posture, plush colour diffusion, and causal sub-assembly staging—each hinged sub-assembly built upright on the apron before clicking onto the body, with zero dangling pieces.',
  motion: 'ambient',
  answers: false,
  group: 'feature',
  seed: 7315,
  aspect: 1.5,
  build: ({ scene, renderer, onDispose }) => {
    legoLight(scene, renderer, onDispose);
    const pieces = build(EEYORE, eeyoreQueue);
    mustHold(pieces, 'eeyore');
    const standPieces = build(LEGO_STANDS.eeyore ?? [], () => null);
    mustHold(standPieces, 'eeyore-stand');
    const turn = new Group();
    const stage = new Group();
    stage.position.set(-13, 0, -8);
    const model = legoModel(pieces, onDispose, true);
    stage.add(model.group);
    const base = legoModel(standPieces, onDispose, true).group;
    stage.add(base);
    turn.add(stage);
    turn.scale.setScalar(SCALE);
    scene.add(turn);
    // Frame the full circle swept by the 36 x 20 display base so nothing ever clips the border.
    const size = 2 * Math.hypot(18, 10) * SCALE;
    return { model, pieces, turn, time: { ...T, build: pieces.length * PER }, size };
  },
  update: (f) => {
    const s = f.state;
    const cam = f.selectCamera('orthographic');
    if (!(cam instanceof OrthographicCamera)) return;
    const half = s.size * 0.54;
    const k = f.w / f.h;
    Object.assign(cam, { left: -half, right: half, top: half / k, bottom: -half / k, near: 0.1, far: 200 });
    cam.position.set(30, 22, 30);
    cam.lookAt(0, 1.9, 0);
    cam.updateProjectionMatrix();
    const finished = f.still && Math.abs(f.t - REST) < 1e-3;
    const loop = loopOf(s.time);
    const u = finished ? finishedAt(s.time) : (f.t + OPEN) % loop;
    s.turn.rotation.y = FACE + (finished ? 0 : (u / loop) * Math.PI * 2);
    s.pieces.forEach((p, i) => s.model.place(i, liftAt(p.order ?? 0, u, s.time), dockAt(p.dock, u, s.time)));
    s.model.commit();
  },
  fallback: ({ ctx, w, h }) => {
    clear(ctx, w, h);
    const pieces = [...build(LEGO_STANDS.eeyore ?? []), ...build(EEYORE, eeyoreQueue)];
    const cam = isometric(w * 0.52, h * 0.64, Math.min(w, h) * 0.024);
    legoFlat(
      ctx,
      cam,
      pieces.map((p) => ({ ...p, x: p.x - 12, z: p.z - 8 })),
    );
  },
});
