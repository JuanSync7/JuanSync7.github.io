import type { Small } from './hiddenshared';

/** Each repo radar article's own hidden-line scene (the owner's ruling of 9 December 2026: a fresh scene
 *  each day). A scene is one file, `kit/radar/<piece id>.ts`, whose default export is a `RadarScene`, and
 *  one line in `kit/radar/list.ts`; `kit/hiddenline.ts` registers every one for the build to bake and check,
 *  and the `radar-scene` figure draws one. This file is the browser's side: it finds a scene's module by
 *  its file's name and loads only the scenes a page shows, so a year of scenes is never one download. */

export interface RadarScene extends Small {
  /** The radar piece the scene is drawn for: also its file's name and its baked file's name. */
  id: string;
}

const MODULES = import.meta.glob<{ default: RadarScene }>('./radar/2*.ts');
const BY_ID = new Map(
  Object.entries(MODULES).map(([path, load]) => [path.replace(/^.*\//, '').replace(/\.ts$/, ''), load]),
);

/** The newest scene's id (ids start with their day), or '' when there is none. */
export function newestRadarScene(): string {
  return [...BY_ID.keys()].sort().at(-1) ?? '';
}

/** Piece `id`'s scene, or null when no scene file has that name. */
export async function importRadarScene(id: string): Promise<RadarScene | null> {
  const load = BY_ID.get(id);
  return load ? (await load()).default : null;
}
