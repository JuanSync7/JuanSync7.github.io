import { cable } from './drawing/cable';
import { reveal } from './drawing/monodraw';
import type { Sketch } from './drawing/monoline';
import { PX } from './expbase';
import { buildSpec, checkSpec, frameOf, moveSpec, type Spec } from './hidden-parts/index.ts';
import type { RadarScene } from './radarscene';

/** A hidden-line scene written as a spec over the parts library (`kit/hidden-parts/`, a synced copy of
 *  frontend-kit's `@juansync7/hidden-parts`; the scene-compose playbook in the experience vault says how to
 *  write one). This is the site's side of it: the drawing kernel's pen draws the parts, its `cable()` the
 *  leads, its `reveal` the reveal tracks, on the cards' floor and frame. A spec that does not hold together
 *  stops the build here with every finding, before a line is drawn. */

export interface Composed extends RadarScene {
  spec: Spec;
  /** What `checkSpec` found: always none, but for a scene the probe loaded (`PROBE`). */
  findings: readonly string[];
}

/** Set on globalThis by the probe (`npm run scene:probe`) before it imports a scene, so a scene that does not
 *  hold together still loads with its findings and every number can be printed. Never set by a build. */
export const PROBE = Symbol.for('hidden-line.probe');
const probing = (): boolean => (globalThis as { [PROBE]?: unknown })[PROBE] === true;

const made = new WeakSet<object>();

/** Was x made by `composed` (the hidden-line check reports each such scene's reuse)? */
export const isComposed = (x: unknown): x is Composed => typeof x === 'object' && x !== null && made.has(x);

/** False only in a visitor's browser on the built site. Every scene the site ships was held to `checkSpec` by its
 *  build (the bake route imports it, `hidden-line:check` and the probe run under Node, where `import.meta.env` is
 *  absent), so the browser only draws it: the check costs 0.2 to 0.9 s a scene, about 13 s of long tasks on a phone
 *  for the blog's covers. Vite writes the constants in, so the built page drops the check's code too. */
const checking = (): boolean => !(import.meta.env?.PROD === true && import.meta.env?.SSR === false);

export function composed(spec: Spec): Composed {
  const findings = checking() ? checkSpec(spec) : [];
  if (findings.length && !probing())
    throw new Error(`hidden-line scene ${spec.id} does not hold together:\n  ${findings.join('\n  ')}`);
  const scene: Composed = {
    id: spec.id,
    spec,
    findings,
    frame: frameOf(spec),
    loop: spec.motion.cycle,
    build(k: Sketch) {
      buildSpec(k, spec, { cable: (run) => void cable(k, { ...run, px: PX }) });
    },
    move(d, t) {
      moveSpec(d.moving, spec, t, reveal);
    },
  };
  made.add(scene);
  return scene;
}
