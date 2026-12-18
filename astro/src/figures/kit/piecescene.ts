import type { RadarScene } from './radarscene';

/** A post's or an article's own hidden-line cover scene, composed like a radar scene (the scene_compose
 *  playbook) and named by the day it was drawn and the piece's slug: one file, `kit/pieces/<day>-<slug>.ts`, whose default export is a
 *  `PieceScene`, and one line in `kit/pieces/list.ts`. `kit/hiddenline.ts` registers every listed one for the
 *  build to bake and check, and the `piece-scene` figure draws one. A cover names it `scene-<day>-<slug>`
 *  (figures/registry.ts). This file is the browser's side: it loads only the scenes a page shows. */
export type PieceScene = RadarScene;

/** A cover id that names a piece scene: `scene-<day>-<slug>`. */
export const SCENE_COVER = /^scene-([a-z0-9]+(?:-[a-z0-9]+)*)$/;

const MODULES = import.meta.glob<{ default: PieceScene }>(['./pieces/*.ts', '!./pieces/index.ts', '!./pieces/list.ts']);
const BY_ID = new Map(
  Object.entries(MODULES).map(([path, load]) => [path.replace(/^.*\//, '').replace(/\.ts$/, ''), load]),
);

/** Every piece scene's id, sorted. */
export const pieceSceneIds = (): string[] => [...BY_ID.keys()].sort();

/** Piece `id`'s scene, or null when no scene file has that name. */
export async function importPieceScene(id: string): Promise<PieceScene | null> {
  const load = BY_ID.get(id);
  return load ? (await load()).default : null;
}
