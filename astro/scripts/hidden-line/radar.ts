// The radar scenes' registry (kit/radar/): every scene file is listed in list.ts, so the build bakes and
// checks it, and its scene's id is its file's name, which is the radar piece's id and the name the sync
// and the card look it up by. Used by check.ts on the site and by selftest.ts on planted fixtures.

/** The files of kit/radar/ that are not scenes. */
export const RADAR_SUPPORT = ['index.ts', 'list.ts'];
const SCENE_FILE = /^(\d{4}-\d{2}-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*)\.ts$/;

/** What is wrong, given each file's default export by file name and the scenes list.ts lists. */
export function radarIssues(files: ReadonlyMap<string, unknown>, listed: readonly unknown[]): string[] {
  const out: string[] = [];
  const idOf = (s: unknown): unknown => (typeof s === 'object' && s !== null && 'id' in s ? s.id : undefined);
  const exported = new Set<unknown>();
  for (const [name, scene] of files) {
    if (RADAR_SUPPORT.includes(name)) continue;
    const id = SCENE_FILE.exec(name)?.[1];
    if (id === undefined) {
      out.push(`kit/radar/${name} is not named by a radar piece's id (<day>-<slug>.ts)`);
      continue;
    }
    exported.add(scene);
    if (idOf(scene) !== id) out.push(`kit/radar/${name}: its scene's id is not its file's name`);
    if (!listed.includes(scene))
      out.push(`kit/radar/${name} is not in kit/radar/list.ts, so it is neither baked nor checked`);
  }
  const seen = new Set<unknown>();
  for (const scene of listed) {
    if (!exported.has(scene)) out.push(`kit/radar/list.ts lists a scene that is no scene file's default export`);
    if (seen.has(idOf(scene))) out.push(`kit/radar/list.ts lists two scenes with one id`);
    seen.add(idOf(scene));
  }
  return out;
}
