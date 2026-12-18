import { defineCanvasFigure } from './define';
import { clear } from './kit/draw';
import { DRAW_IN, drawnAt } from './kit/drawin';
import { isComposed } from './kit/hiddencompose';
import { paintSmall, paper, preloadSmall, type Paper } from './kit/hiddenshared';
import { importPieceScene, pieceSceneIds, type PieceScene } from './kit/piecescene';
import type { CanvasFrame, Figure } from './types';

/** A post's or an article's own cover: a small isometric hidden-line drawing of what the piece is about,
 *  composed from the parts library like a radar day's scene (the scene_compose playbook), with one motion
 *  that says it. Its file is `kit/pieces/<day>-<slug>.ts`, baked and checked at the build (`kit/hiddenline.ts`) and
 *  drawn by the shared renderer, so a page of covers holds one WebGL context. A cover names it
 *  `scene-<day>-<slug>`, which the registry turns into `forScene(slug)`; the bench and the audit name it by data
 *  (`npm run figure -- piece-scene --scene=<slug>`). */

const loaded = new Map<string, PieceScene>();
const loads = new Map<string, Promise<boolean>>();

/** Loads piece `id`'s scene and its baked numbers, once a page. False when no scene has that id. */
export function loadPieceScene(id: string): Promise<boolean> {
  const hit = loads.get(id);
  if (hit) return hit;
  const load = importPieceScene(id).then(async (s) => {
    if (!s) return false;
    await preloadSmall({ [id]: s });
    loaded.set(id, s);
    return true;
  });
  loads.set(id, load);
  return load;
}

/** The first scene, the one the figure shows with no data (the bench, the audit). */
const FIRST = pieceSceneIds()[0] ?? '';

function sceneOf(data: unknown): string {
  const s =
    typeof data === 'object' && data !== null && 'scene' in data ? (data as { scene: unknown }).scene : undefined;
  return typeof s === 'string' ? s : FIRST;
}

const need = async (id: string): Promise<void> => {
  if (!(await loadPieceScene(id))) throw new Error(`piece-scene: no scene file kit/pieces/${id}.ts`);
};
export const ready = need(FIRST);
export const readyFor = (data: unknown): Promise<void> => need(sceneOf(data));

/** The one way a piece scene is painted, shared by the default figure and every bound cover. */
const paintScene =
  (fixed?: string) =>
  ({ ctx, w, h, t, data, state }: CanvasFrame<Paper>): void => {
    clear(ctx, w, h);
    const scene = loaded.get(fixed ?? sceneOf(data));
    if (!scene) return;
    paintSmall(ctx, state, scene, w, h, t, drawnAt(t, DRAW_IN.card));
  };

export default defineCanvasFigure<Paper>({
  id: 'piece-scene',
  title: 'Piece scenes',
  alt: 'A small isometric line drawing of what the piece is about, with one moving part.',
  idea: 'Each post and article gets a cover of what it is about, drawn as a hidden-line drawing, with one motion that shows it.',
  style: 'three',
  motion: 'ambient',
  answers: false,
  group: 'post',
  seed: 905,
  aspect: 1.3,
  setup: () => paper(),
  draw: paintScene(),
});

/** Piece `id`'s cover: the default figure (`base`), bound to that scene and saying its motion in its alt text. */
function bound(base: Figure, id: string): Figure {
  const s = loaded.get(id);
  const alt = isComposed(s) ? `A small isometric line drawing: ${s.spec.motion.says}.` : base.alt;
  return defineCanvasFigure<Paper>({ ...base, alt, setup: () => paper(), draw: paintScene(id) });
}

/** The cover `scene-<day>-<slug>`: the figure bound to that piece's scene, loaded before it mounts. */
export async function forScene(id: string): Promise<Figure> {
  await need(id);
  // This module's own default export, the figure every cover is bound from (the audit reads it as a literal).
  const { default: base } = await import('./piece-scene');
  return bound(base, id);
}
