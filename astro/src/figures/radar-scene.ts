import { defineCanvasFigure } from './define';
import { clear } from './kit/draw';
import { DRAW_IN, drawnAt } from './kit/drawin';
import { paintSmall, paper, preloadSmall, type Paper } from './kit/hiddenshared';
import { importRadarScene, newestRadarScene, type RadarScene } from './kit/radarscene';

/** Each repo radar article's own scene (the owner's ruling of 9 December 2026: a fresh scene each day): a
 *  small isometric hidden-line drawing of what the day's repo does, with one motion that says it. The scene
 *  is the card's data (`{ scene: <piece id> }`); its file is `kit/radar/<piece id>.ts`, baked and checked at
 *  the build like the home page's cards (`kit/hiddenline.ts`), and drawn by the same shared renderer, so a
 *  page of radar cards holds one WebGL context. A card loads its scene before it mounts the figure
 *  (`loadRadarScene`), so the first frame draws the baked numbers. */

const loaded = new Map<string, RadarScene>();
const loads = new Map<string, Promise<boolean>>();

/** Loads piece `id`'s scene and its baked numbers, once a page. False when no scene has that id. A scene
 *  whose baked file cannot be fetched is built in the browser instead, as a home card's is. */
export function loadRadarScene(id: string): Promise<boolean> {
  const hit = loads.get(id);
  if (hit) return hit;
  const load = importRadarScene(id).then(async (s) => {
    if (!s) return false;
    await preloadSmall({ [id]: s });
    loaded.set(id, s);
    return true;
  });
  loads.set(id, load);
  return load;
}

/** The newest scene, the one the figure shows with no data (the bench, the audit). */
const NEWEST = newestRadarScene();

function sceneOf(data: unknown): string {
  const s =
    typeof data === 'object' && data !== null && 'scene' in data ? (data as { scene: unknown }).scene : undefined;
  return typeof s === 'string' ? s : NEWEST;
}

const need = async (id: string): Promise<void> => {
  if (!(await loadRadarScene(id))) throw new Error(`radar-scene: no scene file kit/radar/${id}.ts`);
};
export const ready = need(NEWEST);

/** The scene the data names, loaded before the figure mounts: the bench's `data` query
 *  (`npm run figure -- radar-scene --scene=<id>`), so any day's scene can be sheeted, not only the newest. A
 *  name with no scene file fails the load, so the audit says so instead of drawing a blank card. */
export const readyFor = (data: unknown): Promise<void> => need(sceneOf(data));

export default defineCanvasFigure<Paper>({
  id: 'radar-scene',
  title: 'Radar scenes',
  alt: 'A small isometric line drawing of what the day’s repo does, with one moving part: for the 9 December 2026 article, a request waits at a barrier while a hold the size of its most possible cost stands on a member’s budget column under the cap, then the barrier lifts, the request passes, the hold shrinks to the real cost and a line is written in the ledger.',
  idea: 'Each radar article gets a scene of what its repo does, drawn as a hidden-line drawing, and one motion that shows the repo at work.',
  style: 'three',
  motion: 'ambient',
  answers: false,
  group: 'post',
  seed: 904,
  aspect: 1.3,
  setup: () => paper(),
  draw: ({ ctx, w, h, t, data, state }) => {
    clear(ctx, w, h);
    const scene = loaded.get(sceneOf(data));
    // Not loaded: the card mounts the figure only once it is (RadarFigure), so this is a misuse, drawn as nothing.
    if (!scene) return;
    paintSmall(ctx, state, scene, w, h, t, drawnAt(t, DRAW_IN.card));
  },
});
