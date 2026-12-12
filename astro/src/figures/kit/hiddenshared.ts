import { Color, OrthographicCamera, Scene, Vector2, WebGLRenderer } from 'three';
import { cableIssues } from './drawing/cable';
import type { Drawing } from './drawing/monodraw';
import { softwareGL } from './gpu';
import { drawBaked, monodraw, type Baked } from './drawing/monodraw';
import { Sketch } from './drawing/monoline';
import { loadBaked } from './bakedio';
import { drawIn } from './drawin';
import { CAMERA, LOOK, frameCamera, type Frame } from './hiddenview';

/** Small hidden-line scenes (R-FIG-28) for figures that appear several times on one page, such as
 *  the home page's six experience cards. A page may hold one WebGL scene; six cards each with
 *  their own context would hold six more. So every small scene here is drawn by one shared,
 *  hidden renderer with the drawing kernel's pen (`monodraw`), and the picture is copied onto the
 *  figure's own 2D canvas. Scenes are built once per page and kept: each card shows its own.
 *
 *  Building a scene (its edges and silhouettes, its merged plates) is the costly part, and its
 *  answer never changes, so the site works it out at its build (`pages/baked/[scene].json.ts`)
 *  and a figure loads the numbers first (`preloadSmall`); drawing them is cheap. A scene with no
 *  baked numbers (a fetch that failed) is still built here, as before. */

/** One small scene: what it builds and how it moves at time `t` (seconds). */
export interface Small {
  build(k: Sketch): void;
  move(d: Drawing, t: number): void;
  /** The box the camera frames: [x0, y0, z0, x1, y1, z1]. */
  frame: Frame;
  /** Its motion's cycle (seconds), when the motion is a loop the build holds closed (kit/hiddenwrap.ts). */
  loop?: number;
}

interface Built {
  scene: Scene;
  draw: Drawing;
}

let gl: WebGLRenderer | null | undefined;
/** WebGL without a GPU: each picture costs about 100 ms, so it is redrawn a few times a second. */
let slow = false;
const cam = new OrthographicCamera(-1, 1, 1, -1, CAMERA.near, CAMERA.far);
const built = new Map<Small, Built>();
const baked = new Map<Small, Baked>();

/** Fetches the baked numbers of each scene in `scenes` (by the name its file goes by). Never
 *  rejects: a scene that fails to load is built in the browser instead. */
export async function preloadSmall(scenes: Record<string, Small>): Promise<void> {
  await Promise.all(
    Object.entries(scenes).map(async ([id, s]) => {
      if (baked.has(s)) return;
      const b = await loadBaked(id);
      // Missing or unreadable: built in the browser instead.
      if (b) baked.set(s, b);
    }),
  );
}

function renderer(): WebGLRenderer | null {
  if (gl !== undefined) return gl;
  try {
    const canvas = document.createElement('canvas');
    slow = softwareGL();
    gl = new WebGLRenderer({ canvas, antialias: !slow, alpha: true, preserveDrawingBuffer: true });
    gl.setClearColor(new Color(0x000000), 0);
    gl.setPixelRatio(1);
  } catch {
    gl = null;
  }
  return gl;
}

/** The fallback: the scene built in the browser, with the checks the site's build runs. */
function buildHere(s: Small): Drawing {
  const k = new Sketch();
  s.build(k);
  const clashes = k.clashes();
  if (clashes.length) throw new Error(`hidden-line scene: parts stand inside each other: ${clashes.join(', ')}`);
  const loose = cableIssues(k);
  if (loose.length) throw new Error(`hidden-line scene: cables break the cabling rule: ${loose.join('; ')}`);
  return monodraw(k, LOOK, () => undefined);
}

function build(s: Small): Built {
  const hit = built.get(s);
  if (hit) return hit;
  const scene = new Scene();
  // Kept for the page's life: the scenes are small and each is shown on every visit.
  const ready = baked.get(s);
  const draw = ready ? drawBaked(ready, () => undefined) : buildHere(s);
  scene.add(draw.root);
  const out = { scene, draw };
  built.set(s, out);
  return out;
}

/** A figure's copy of its scene: redrawn only when the frame changes, pasted every frame. */
export interface Paper {
  key: string;
  copy: HTMLCanvasElement | null;
}
export const paper = (): Paper => ({ key: '', copy: null });

/** Draws scene `s` at time `t` into `ctx` (w × h CSS pixels, its transform already scaled by the
 *  pixel ratio), with the first `pen` (0 to 1) of its lines drawn (kit/drawin.ts). Returns false
 *  when there is no WebGL, so the figure draws its fallback. */
export function paintSmall(
  ctx: CanvasRenderingContext2D,
  p: Paper,
  s: Small,
  w: number,
  h: number,
  t: number,
  pen = 1,
): boolean {
  const r = renderer();
  // Say which renderer ran, as a three.js figure does, so the audit can tell a scene from its fallback.
  ctx.canvas.dataset.renderer = r ? 'webgl' : '2d-fallback';
  if (!r) return false;
  const dpr = ctx.canvas.width / w;
  const [W, H] = [Math.round(w * dpr), Math.round(h * dpr)];
  // 24 frames a second reads as smooth at this size; without a GPU, 4.
  const key = `${W}x${H}:${Math.floor(t * (slow ? 4 : 24))}:${Math.round(pen * 60)}`;
  if (key !== p.key || !p.copy) {
    p.key = key;
    const b = build(s);
    // The pen first, then the scene's own motion, which may trace lines of its own (a plotted
    // chart): it has the last word on those.
    drawIn(b.draw.root, pen);
    s.move(b.draw, t);
    const size = r.getSize(new Vector2());
    if (size.x !== W || size.y !== H) r.setSize(W, H, false);
    frameCamera(cam, s.frame, w, h, 1.02);
    b.draw.fit(w, h, dpr);
    r.render(b.scene, cam);
    p.copy ??= document.createElement('canvas');
    if (p.copy.width !== W || p.copy.height !== H) [p.copy.width, p.copy.height] = [W, H];
    const c = p.copy.getContext('2d');
    c?.clearRect(0, 0, W, H);
    c?.drawImage(r.domElement, 0, 0);
  }
  ctx.drawImage(p.copy, 0, 0, W, H, 0, 0, w, h);
  return true;
}
