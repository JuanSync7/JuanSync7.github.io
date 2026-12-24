import { OrthographicCamera } from 'three';
import { defineThreeFigure } from './defineThree';
import { camera } from './kit/camera';
import { clear } from './kit/draw';
import { solid, type Box } from './kit/hairline';
import { loadBaked } from './kit/bakedio';
import { withPlates } from './kit/bakedplates';
import { drawBaked, monodraw, Sketch, type Baked, type Drawing } from './kit/draft';
import { DRAW_IN, drawIn, drawnAt } from './kit/drawin';
import { LOOK, frameCamera } from './kit/hiddenview';
import { PLANT_DIST, PLANT_FRAME, plantScene, polar, siteFor } from './kit/meltdown';

/** Meltdown's plant on the bench: the site a four-player table plays on, with two shared reactors,
 *  drawn by the same scene the game bakes for every table (kit/cards/plantscene.ts). The bench is
 *  where the hidden-line audit reads it: the game itself draws the flat sheets the build makes. */

/** The plant's lines, worked out at the site's build (pages/baked/[scene].json.ts). */
let baked: Baked | null = null;
export const ready = loadBaked('meltdown-plant').then((b) => {
  baked = b;
});

interface State {
  draw: Drawing;
  drawn: number;
  fit: string;
  frame: number;
  dpr: () => number;
}

export default defineThreeFigure<State>({
  id: 'meltdown-plant',
  title: 'The Meltdown plant',
  alt: 'An isometric line drawing of a power station inside a round fence: four glass reactors on a ring, two shared reactors either side of the fuel store and its stack of cards, an operations building, a waste yard with a vent stack, cooling towers, silos, offices and a switchyard whose line runs out over pylons, with a guarded gate, a car park and two stands of trees outside.',
  idea: 'The site Meltdown is played on, drawn whole and still: on the bench it is read, and the game lays its moving parts (fluid, smoke, cars, people, swaying trees) over the flat sheets the build makes from it.',
  motion: 'still',
  answers: false,
  group: 'feature',
  seed: 4,
  aspect: 6 / 5,
  build: ({ scene, renderer, onDispose }) => {
    const k = new Sketch();
    plantScene(k, 4, 2);
    const draw = baked ? drawBaked(withPlates(baked, k), onDispose) : monodraw(k, LOOK, onDispose);
    scene.add(draw.root);
    return { draw, drawn: 0, fit: '', frame: -1, dpr: () => renderer.getPixelRatio() };
  },
  update: (f) => {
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
  },
  fallback: ({ ctx, w, h }) => {
    // Without WebGL: the ground, the reactors and the store as hairline solids, back to front.
    clear(ctx, w, h);
    const scale = Math.min(w / 92, h / 76);
    const cam = camera({ cx: w * 0.5, cy: h * 0.45, scale, yaw: Math.PI / 4, pitch: 0.6155, dist: Infinity });
    const pen = { ctx, cam, t: 0 };
    const box = (x: number, z: number, r: number, y: number): Box => ({
      x0: x - r,
      x1: x + r,
      y0: 0,
      y1: y,
      z0: z - r,
      z1: z + r,
    });
    const site = siteFor(2);
    const reactors = [90, 180, 270, 360].map((deg) => polar(site.ring, deg - 45));
    [...reactors, polar(site.shared, 0), polar(site.shared, 180)]
      .sort((a, b) => a[0] + a[2] - (b[0] + b[2]))
      .forEach(([x, , z]) => solid(pen, box(x, z, 4, 5.5)));
    solid(pen, box(0, 0, 3.5, 2.6));
  },
});
