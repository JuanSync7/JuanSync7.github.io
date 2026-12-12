import { BufferGeometry, Group, InstancedMesh, MeshBasicMaterial, Vector3, type Matrix4 } from 'three';
import type { Drawing, Layer } from './drawing/monodraw';
import { Sketch, type Tier, type V3 } from './drawing/monoline';
import type { Composed } from './hiddencompose';
import { cullLayer } from './hiddencull';
import { depthField, type DepthField } from './hiddendepth';
import { layout, LIMITS, splitRef, tracksOf, valueAt } from './hidden-parts/index.ts';
import { CARD } from './hiddenline';
import { shipScene, spanOf } from './hiddenship';
import type { Frame } from './hiddenview';

/** What a composed scene shows at rest, the figure audit's first frame (0.8 s): how much of its hot piece
 *  and of each placed part a reader sees, measured on the drawing the build ships. Every mover is posed as the
 *  motion has it then; a line is seen where no plate of the scene stands in front of it (kit/hiddencull.ts).
 *  A part's share is what it shows in the scene over what it shows standing alone, so its own back edges are
 *  not counted against it; the hot piece's is over what it shows alone, so a piece shut in its own drawer is
 *  not seen. Every drawing it measures, the whole scene and each part alone, is made by shipScene, as the
 *  build makes the scene. The scene_compose playbook's checks `seen` (LIMITS.hotSeenMin, partSeenMin). */

export interface Seen {
  /** The share of the hot piece's lines seen (0 when it is gone, unrevealed or hidden). */
  hot: number;
  parts: { id: string; share: number }[];
}

/** Every mover's world matrix and whether it is drawn at time t, and the share a reveal has drawn. */
function poseAt(scene: Composed, k: Sketch, t: number): Map<string, { m: Matrix4; shown: boolean; share: number }> {
  const root = new Group();
  const moving = new Map<string, Group>();
  for (const l of k.lives) {
    const g = new Group();
    g.position.set(...l.pivot);
    root.add(g);
    moving.set(l.name, g);
  }
  const d: Drawing = {
    root,
    moving,
    fit: () => undefined,
    spots: (n) => new InstancedMesh(new BufferGeometry(), new MeshBasicMaterial(), n),
  };
  scene.move(d, t);
  root.updateMatrixWorld(true);
  const out = new Map<string, { m: Matrix4; shown: boolean; share: number }>();
  const tracks = tracksOf(scene.spec, layout(scene.spec).placed);
  for (const [name, g] of moving) {
    const reveal = tracks.find((tr) => tr.mover === name && tr.channel === 'reveal');
    const share = reveal ? Math.min(1, Math.max(0, valueAt(reveal.keys, t, reveal.ease))) : 1;
    out.set(name, { m: g.matrixWorld.clone(), shown: g.visible, share });
  }
  return out;
}

/** A layer moved by matrix m, its lines cut to the first `share` of each tier's segments (as a reveal draws). */
function moved(layer: Layer, m: Matrix4, share = 1): Layer {
  const v = new Vector3();
  const map = (a: Float32Array): Float32Array => {
    const out = new Float32Array(a.length);
    for (let i = 0; i + 2 < a.length; i += 3) {
      v.set(a[i] ?? 0, a[i + 1] ?? 0, a[i + 2] ?? 0).applyMatrix4(m);
      [out[i], out[i + 1], out[i + 2]] = [v.x, v.y, v.z];
    }
    return out;
  };
  const fill: Layer['fill'] = {};
  for (const [f, a] of Object.entries(layer.fill) as ['ground' | 'signal', Float32Array | undefined][])
    if (a) fill[f] = map(a);
  const line: Layer['line'] = {};
  for (const [tier, a] of Object.entries(layer.line) as [Tier, Float32Array | undefined][])
    if (a) line[tier] = map(a.subarray(0, Math.round((share * a.length) / 6) * 6));
  return { fill, line };
}

/** The total length of a layer's lines. */
function lengthOf(layer: Layer): number {
  let n = 0;
  for (const a of Object.values(layer.line)) {
    if (!a) continue;
    for (let i = 0; i + 5 < a.length; i += 6)
      n += Math.hypot((a[i + 3] ?? 0) - (a[i] ?? 0), (a[i + 4] ?? 0) - (a[i + 1] ?? 0), (a[i + 5] ?? 0) - (a[i + 2] ?? 0)); // prettier-ignore
  }
  return n;
}

/** The drawing of what sketch k holds, made by shipScene at a card's sizes. Its findings are not read here:
 *  a part drawn alone is not a scene, and the whole scene is shipped and checked by the build. */
function shipped(k: Sketch, frame: Frame): ReturnType<typeof shipScene>['baked'] {
  const build = (into: Sketch): void => {
    into.parts.push(...k.parts);
    into.lines.push(...k.lines);
    into.lives.push(...k.lives);
  };
  return shipScene({ build, frame, figure: 'radar-scene', plates: true, px: CARD }).baked;
}

/** The scene's layers as drawn at t: the still layer, then each shown mover posed, by name. */
function layersOf(k: Sketch, frame: Frame, pose: ReturnType<typeof poseAt>): { name: string | null; layer: Layer }[] {
  const b = shipped(k, frame);
  const out: { name: string | null; layer: Layer }[] = [{ name: null, layer: b.root }];
  for (const l of b.lives) {
    const p = pose.get(l.name);
    if (p?.shown) out.push({ name: l.name, layer: moved(l.layer, p.m, p.share) });
  }
  return out;
}

const field = (layers: { layer: Layer }[]): DepthField => depthField(layers.map(({ layer }) => ({ layer, at: [0, 0, 0] as V3 }))); // prettier-ignore

/** How much of what `own` shows alone it shows in front of `all`'s plates; null when it shows nothing alone. */
function shareOf(own: Layer[], alone: DepthField, all: DepthField, step: number): number | null {
  const by = (f: DepthField): number => own.reduce((n, l) => n + lengthOf(cullLayer(l, f, step).layer), 0);
  const base = by(alone);
  return base > 1e-6 ? by(all) / base : null;
}

/** What the composed scene shows at the audit's first frame. */
export function seenAtRest(scene: Composed): Seen {
  const t = LIMITS.frozen[0];
  const whole = new Sketch();
  scene.build(whole);
  const pose = poseAt(scene, whole, t);
  const all = field(layersOf(whole, scene.frame, pose));
  const step = spanOf(scene.frame) / 700;
  const ofInstance = (id: string, only?: string): Layer[] | null => {
    const k = new Sketch();
    scene.build(k);
    const mine = (obj: string): boolean => (only ? obj === only : obj === id || obj.startsWith(`${id}.`));
    const sub = new Sketch();
    sub.parts.push(...k.parts.filter((p) => mine(p.obj)));
    sub.lines.push(...k.lines.filter((l) => l.obj !== undefined && mine(l.obj)));
    sub.lives.push(...k.lives.filter((l) => mine(l.name)));
    const layers = layersOf(sub, scene.frame, pose);
    return layers.some((l) => lengthOf(l.layer) > 0) ? layers.map((l) => l.layer) : null;
  };
  const parts: Seen['parts'] = [];
  for (const inst of scene.spec.parts) {
    const own = ofInstance(inst.id);
    const share = own && shareOf(own, field(own.map((layer) => ({ layer }))), all, step);
    if (share !== null && share !== undefined) parts.push({ id: inst.id, share });
  }
  const [hotId, piece] = splitRef(scene.spec.hot);
  const hotName = piece === 'body' ? hotId : `${hotId}.${piece}`;
  const hot = ofInstance(hotId, hotName);
  const share = hot && shareOf(hot, field(hot.map((layer) => ({ layer }))), all, step);
  return { hot: share ?? 0, parts };
}

/** Every way the composed scene hides what it must show at rest (code `seen`), none when it shows it. */
export function seenIssues(scene: Composed, s: Seen = seenAtRest(scene)): string[] {
  const out: string[] = [];
  const t = LIMITS.frozen[0];
  if (s.hot < LIMITS.hotSeenMin) out.push(`[seen] at ${t} s only ${s.hot.toFixed(2)} of the hot ${scene.spec.hot}'s lines are seen (at least ${LIMITS.hotSeenMin}): bring it out (open what holds it, reveal it before ${t} s) or move what stands in front of it`); // prettier-ignore
  for (const p of s.parts)
    if (p.share < LIMITS.partSeenMin) out.push(`[seen] at ${t} s only ${p.share.toFixed(2)} of ${p.id}'s lines are seen (at least ${LIMITS.partSeenMin}): stand tall parts at the back (small x or z), low ones in front`); // prettier-ignore
  return out;
}
