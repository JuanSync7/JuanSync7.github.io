import { Group, OrthographicCamera } from 'three';
import { defineThreeFigure } from './defineThree';
import { isometric } from './kit/camera';
import { clear } from './kit/draw';
import { mustHold } from './kit/legocheck';
import { DONKEY, DONKEY_STAND } from './kit/legodonkey';
import { legoFlat } from './kit/legoflat';
import { finishedAt, liftAt, loopOf, type Timeline } from './kit/legoplay';
import { legoLight, legoModel, type LegoModel } from './kit/legoscene';
import type { Piece } from './kit/legoset';
import { build } from './kit/legoswap';

/** Bramble, a pack donkey built in LEGO: hooves first, then the trunk, the panniers and their
 *  carrots, the neck, the head and the hanging ears, on a stand that is there from the first frame.
 *  It stands finished, comes apart last on first off, and turns once through every loop. Under
 *  reduced motion it rests finished. The model (kit/legodonkey) must pass the catalogue's checks. */

const SCALE = 0.5;
/** The time a still rests at (the frame loop reaches it in steps, so compare with a tolerance). */
const REST = 1.2;
/** Where the loop opens: the carrots are in the baskets, the neck and head going on. */
const OPEN = 24;
/** The turn that shows the donkey face first, from the front left. */
const FACE = 1.6;
/** Seconds per piece while building; the rest of the standard timeline. */
const PER = 0.12;
const T = { hold: 6, tear: 8, rest: 2.5, press: 0.55, lift: 0.7, drop: 6 };
/** The middle of the stand (studs), which the model turns about, and half the frame's height. */
const MID = { x: 15, y: 7, z: 6 };
const HALF = 17 * SCALE;

interface State {
  model: LegoModel;
  pieces: Piece[];
  turn: Group;
  time: Timeline;
}

export default defineThreeFigure<State>({
  id: 'lego-donkey',
  title: 'LEGO lop-eared donkey',
  alt: 'A sleepy lop-eared donkey carrying two baskets of carrots, built in LEGO piece by piece on a stand, turning slowly, then taken apart and built again.',
  idea: 'A living shape can be planned from a few true proportions and still be made only of standard parts.',
  motion: 'ambient',
  answers: false,
  group: 'feature',
  seed: 7313,
  aspect: 1.2,
  build: ({ scene, renderer, onDispose }) => {
    legoLight(scene, renderer, onDispose);
    const pieces = build(DONKEY);
    mustHold(pieces, 'donkey');
    const model = legoModel(pieces, onDispose, true);
    const donkey = new Group();
    donkey.position.set(-MID.x, 0, -MID.z);
    donkey.add(model.group, legoModel(build(DONKEY_STAND), onDispose, true).group);
    const turn = new Group();
    turn.add(donkey);
    turn.scale.setScalar(SCALE);
    scene.add(turn);
    return { model, pieces, turn, time: { ...T, build: pieces.length * PER } };
  },
  update: (f) => {
    const s = f.state;
    const cam = f.selectCamera('orthographic');
    if (!(cam instanceof OrthographicCamera)) return;
    // The frame holds the circle the stand sweeps (17.5 studs) as well as the ears.
    const k = f.w / f.h;
    const half = Math.max(HALF, (18 * SCALE) / k);
    Object.assign(cam, { left: -half * k, right: half * k, top: half, bottom: -half, near: 0.1, far: 200 });
    const y = MID.y * SCALE;
    cam.position.set(30, y + 20, 30);
    cam.lookAt(0, y, 0);
    cam.updateProjectionMatrix();
    const finished = f.still && Math.abs(f.t - REST) < 1e-3;
    const loop = loopOf(s.time);
    const u = finished ? finishedAt(s.time) : (f.t + OPEN) % loop;
    s.turn.rotation.y = FACE + (finished ? 0 : (u / loop) * Math.PI * 2);
    s.pieces.forEach((p, i) => s.model.place(i, liftAt(p.order ?? 0, u, s.time)));
    s.model.commit();
  },
  fallback: ({ ctx, w, h }) => {
    clear(ctx, w, h);
    const cam = isometric(w * 0.5, h * 0.72, Math.min(w, h) * 0.026);
    legoFlat(
      ctx,
      cam,
      build(DONKEY).map((p) => ({ ...p, x: p.x - MID.x, z: p.z - MID.z })),
    );
  },
});
