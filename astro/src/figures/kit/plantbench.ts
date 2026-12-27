import { OrthographicCamera } from 'three';
import type { ThreeEnv, ThreeFrame } from '../defineThree';
import type { CanvasFrame } from '../types';
import { withPlates } from './bakedplates';
import { camera } from './camera';
import { drawBaked, monodraw, Sketch, type Baked, type Drawing } from './draft';
import { clear } from './draw';
import { DRAW_IN, drawIn, drawnAt } from './drawin';
import { solid } from './hairline';
import { frameCamera, LOOK } from './hiddenview';
import { PLANT_DIST, PLANT_FRAME } from './meltdown';

/** How a Meltdown plant is shown on the bench: the whole site still, drawn in once by the pen. The
 *  round plant (meltdown-plant) and the team battle's square one (meltdown-teams) share it. */

export interface PlantState {
  draw: Drawing;
  drawn: number;
  fit: string;
  frame: number;
  dpr: () => number;
}

export function buildPlant(
  { scene, renderer, onDispose }: ThreeEnv,
  build: (k: Sketch) => void,
  baked: Baked | null,
): PlantState {
  const k = new Sketch();
  build(k);
  const draw = baked ? drawBaked(withPlates(baked, k), onDispose) : monodraw(k, LOOK, onDispose);
  scene.add(draw.root);
  return { draw, drawn: 0, fit: '', frame: -1, dpr: () => renderer.getPixelRatio() };
}

export function showPlant(f: ThreeFrame<PlantState>): string | void {
  const cam = f.selectCamera('orthographic');
  if (!(cam instanceof OrthographicCamera)) return;
  const s = f.state;
  const size = `${f.w}x${f.h}x${s.dpr()}`;
  if (size !== s.fit) {
    s.fit = size;
    frameCamera(cam, PLANT_FRAME, f.w, f.h, 1.02, PLANT_DIST);
    s.draw.fit(f.w, f.h, s.dpr());
  }
  const pen = drawnAt(f.t, DRAW_IN.hero);
  if (s.drawn < 1) {
    s.drawn = pen;
    drawIn(s.draw.root, pen, []);
  }
  const frame = Math.floor(f.t * 30);
  f.renderWhen(f.still || frame !== s.frame);
  s.frame = frame;
  return 'the plant';
}

/** Without WebGL: the reactors and the store as hairline solids, back to front. */
export function plantBlocks(
  { ctx, w, h }: CanvasFrame<null>,
  reactors: readonly (readonly [number, number, number])[],
): void {
  clear(ctx, w, h);
  const scale = Math.min(w / 92, h / 76);
  const cam = camera({ cx: w * 0.5, cy: h * 0.45, scale, yaw: Math.PI / 4, pitch: 0.6155, dist: Infinity });
  const block = (x: number, z: number, r: number, y1: number) =>
    solid({ ctx, cam, t: 0 }, { x0: x - r, x1: x + r, y0: 0, y1, z0: z - r, z1: z + r });
  [...reactors].sort((a, b) => a[0] + a[2] - (b[0] + b[2])).forEach(([x, , z]) => block(x, z, 4, 5.5));
  block(0, 0, 3.5, 2.6);
}
