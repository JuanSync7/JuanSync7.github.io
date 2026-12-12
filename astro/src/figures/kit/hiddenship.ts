import { BufferGeometry, Group, InstancedMesh, Matrix4, MeshBasicMaterial, Vector3 } from 'three';
import { cableIssues } from './drawing/cable';
import { bake, type Baked, type Drawing } from './drawing/monodraw';
import { Sketch, type V3 } from './drawing/monoline';
import { frameIssues, inked, leakIssues, pointsOf, sunkIssues } from './hiddencheck';
import { cullBaked } from './hiddencull';
import { depthField } from './hiddendepth';
import type { HiddenScene } from './hiddenline';
import { LOOK, RIGHT, UP, cornersOf, type Frame } from './hiddenview';
import { wrapIssues, wrapOf } from './hiddenwrap';

/** Builds a hidden-line scene the way the site ships it, and checks it. The build calls this for
 *  every scene (pages/baked/[scene].json.ts) and fails on any finding; `npm run hidden-line:check`
 *  prints the same findings with the numbers behind them. */

export interface Shipped {
  baked: Baked;
  findings: string[];
  stats: { segments: number; cut: number; ms: number };
}

/** How wide the frame is on screen, in world units. */
export function spanOf(frame: Frame): number {
  const c = cornersOf(frame);
  const across = (axis: Vector3): number =>
    Math.max(...c.map((p) => p.dot(axis))) - Math.min(...c.map((p) => p.dot(axis)));
  return Math.max(across(RIGHT), across(UP));
}

/** Where every moving part and signal spot goes over the scene's motion. */
function motionIssues(s: HiddenScene, baked: Baked): string[] {
  if (!s.move) return [];
  const root = new Group();
  const moving = new Map<string, Group>();
  for (const l of baked.lives) {
    const g = new Group();
    g.position.set(...l.pivot);
    root.add(g);
    moving.set(l.name, g);
  }
  const spots: InstancedMesh[] = [];
  const d: Drawing = {
    root,
    moving,
    fit: () => undefined,
    spots: (n) => {
      const m = new InstancedMesh(new BufferGeometry(), new MeshBasicMaterial(), n);
      spots.push(m);
      return m;
    },
  };
  const out: { name: string; points: V3[] }[] = [];
  const [m, v] = [new Matrix4(), new Vector3()];
  for (let t = 0; t <= (s.cycle ?? 0); t += 0.05) {
    s.move(d, t);
    root.updateMatrixWorld(true);
    for (const l of baked.lives) {
      const g = moving.get(l.name);
      if (!g?.visible) continue;
      const pts = [...pointsOf(l.layer)].map((p) =>
        v
          .set(...p)
          .applyMatrix4(g.matrixWorld)
          .toArray(),
      );
      out.push({ name: `${l.name} at ${t.toFixed(2)} s`, points: pts });
    }
    for (const sp of spots)
      for (let i = 0; i < sp.count; i++) {
        sp.getMatrixAt(i, m);
        out.push({ name: `signal spot at ${t.toFixed(2)} s`, points: [v.setFromMatrixPosition(m).toArray()] });
      }
  }
  return frameIssues(s.frame, out, s.dist).map((f) => `in motion, ${f}`);
}

export function shipScene(s: HiddenScene): Shipped {
  const t0 = performance.now();
  const k = new Sketch();
  s.build(k);
  const findings: string[] = [];
  const clashes = k.clashes();
  if (clashes.length) findings.push(`parts stand inside each other: ${clashes.join(', ')}`);
  const loose = cableIssues(k);
  if (loose.length) findings.push(`cables break the cabling rule: ${loose.join('; ')}`);
  const plain = bake(k, LOOK);
  const span = spanOf(s.frame);
  // Hide lines finely enough that a cut lands within half a device pixel at the largest size.
  const step = span / s.px[1] / 2;
  const coarse = span / s.px[0];
  const { baked, cut, field } = cullBaked(plain, step);
  const still = [{ layer: baked.root, at: [0, 0, 0] as V3 }];
  const lives = baked.lives.map((l) => ({ layer: l.layer, at: l.pivot }));
  const livesField = lives.length ? depthField(lives) : null;
  const fields = livesField ? [field, livesField] : [field];
  const ink = inked([...still, ...lives], fields, coarse);
  findings.push(
    ...frameIssues(
      s.frame,
      [
        { name: 'still parts', points: pointsOf(baked.root) },
        ...baked.lives.map((l) => ({ name: `${l.name} at rest`, points: pointsOf(l.layer, l.pivot) })),
      ],
      s.dist,
    ),
    ...motionIssues(s, baked),
    ...leakIssues('still', still, field, coarse, step, ink),
    ...sunkIssues(k.lines, field, step),
  );
  if (livesField)
    findings.push(
      ...leakIssues('moving parts at rest: their', lives, field, coarse, step, ink),
      ...leakIssues('still lines behind a moving part at rest: the', still, livesField, coarse, step, ink),
    );
  if (s.move && s.loop !== undefined) findings.push(...wrapIssues(wrapOf(s.move, baked, s.loop, span), s.loop));
  const segments = Object.values(baked.root.line).reduce((n, a) => n + (a ? a.length / 6 : 0), 0);
  return { baked, findings, stats: { segments, cut, ms: Math.round(performance.now() - t0) } };
}
