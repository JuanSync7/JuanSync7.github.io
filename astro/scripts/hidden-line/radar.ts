// The radar scenes' registry (kit/radar/): every scene file is listed in list.ts, so the build bakes and
// checks it, and its scene's id is its file's name, which is the radar piece's id and the name the sync
// and the card look it up by. Used by check.ts on the site and by selftest.ts on planted fixtures.

/** The files of kit/radar/ that are not scenes. */
export const RADAR_SUPPORT = ['index.ts', 'list.ts'];
const SCENE_FILE = /^(\d{4}-\d{2}-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*)\.ts$/;

/** What is wrong, given each file's default export by file name and the scenes list.ts lists. */
export function radarIssues(files: ReadonlyMap<string, unknown>, listed: readonly unknown[]): string[] {
  return sceneFileIssues(files, listed, 'radar', SCENE_FILE, "a radar piece's id (<day>-<slug>.ts)");
}

/** The cover scenes of posts and articles (kit/pieces/): named <day>-<slug>, the day the scene was drawn
 *  and the piece's slug (the parts library holds every spec's id to that shape). */
const PIECE_FILE = SCENE_FILE;
export function pieceIssues(files: ReadonlyMap<string, unknown>, listed: readonly unknown[]): string[] {
  return sceneFileIssues(files, listed, 'pieces', PIECE_FILE, "<day>-<the piece's slug>.ts");
}

function sceneFileIssues(
  files: ReadonlyMap<string, unknown>,
  listed: readonly unknown[],
  dir: string,
  pattern: RegExp,
  named: string,
): string[] {
  const out: string[] = [];
  const idOf = (s: unknown): unknown => (typeof s === 'object' && s !== null && 'id' in s ? s.id : undefined);
  const exported = new Set<unknown>();
  for (const [name, scene] of files) {
    if (RADAR_SUPPORT.includes(name)) continue;
    const id = pattern.exec(name)?.[1];
    if (id === undefined) {
      out.push(`kit/${dir}/${name} is not named by ${named}`);
      continue;
    }
    exported.add(scene);
    if (idOf(scene) !== id) out.push(`kit/${dir}/${name}: its scene's id is not its file's name`);
    if (!listed.includes(scene))
      out.push(`kit/${dir}/${name} is not in kit/${dir}/list.ts, so it is neither baked nor checked`);
  }
  const seen = new Set<unknown>();
  for (const scene of listed) {
    if (!exported.has(scene)) out.push(`kit/${dir}/list.ts lists a scene that is no scene file's default export`);
    if (seen.has(idOf(scene))) out.push(`kit/${dir}/list.ts lists two scenes with one id`);
    seen.add(idOf(scene));
  }
  return out;
}
