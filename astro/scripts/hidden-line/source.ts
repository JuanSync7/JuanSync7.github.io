// The build mechanics of the hidden-line playbook, read from the source: every hidden-line figure
// is in the registry, nothing bakes with the pen but shipScene, loads its baked numbers before it mounts and frames its camera the one way;
// the build bakes the registry; and no scene file draws with a light, a translucent line or a pen
// of its own. Used by check.ts on the site and by selftest.ts on planted fixtures.

/** A file's path from src/ and its text. */
export type Files = Map<string, string>;

/** Ways of drawing the style forbids in a scene: lights and shading, lines that are not the pen's,
 *  and anything see-through. */
const FORBIDDEN: [RegExp, string][] = [
  [/\bEdgesGeometry\b/, 'EdgesGeometry (round things lose their outline): use the pen'],
  [
    /\bLine(Basic|Dashed)Material\b|\bnew LineMaterial\b/,
    'a line material of its own (a second line width): use the pen',
  ],
  [/\bMesh(Standard|Phong|Lambert|Physical|Toon)Material\b/, 'a shaded material: plates are flat ground'],
  [/\b(Ambient|Directional|Point|Spot|Hemisphere|RectArea)Light\b/, 'a light: the style has no shading'],
  [/\btransparent\s*:\s*true\b|\bopacity\s*[:=]/, 'a see-through line or plate: mix the tone onto the ground'],
];

const imports = (text: string): string[] => [...text.matchAll(/from '(\.{1,2}\/[^']+)'/g)].map((m) => m[1] ?? '');

function resolve(from: string, rel: string): string {
  const parts = from.split('/').slice(0, -1);
  for (const p of rel.split('/')) {
    if (p === '..') parts.pop();
    else if (p !== '.') parts.push(p);
  }
  const path = parts.join('/');
  return path.endsWith('.ts') ? path : `${path}.ts`;
}

/** Every file reached from `start` through relative imports, leaving out the drawing kernel. */
function reach(files: Files, start: string[]): string[] {
  const seen = new Set<string>();
  const todo = [...start];
  while (todo.length) {
    const f = todo.pop() ?? '';
    if (seen.has(f) || !files.has(f) || f.includes('/kit/drawing/')) continue;
    seen.add(f);
    todo.push(...imports(files.get(f) ?? '').map((r) => resolve(f, r)));
  }
  return [...seen];
}

const PEN = /import \{[^}]*\b(Sketch|monodraw|drawBaked)\b[^}]*\} from '\.\/kit\/draft'|\bpaintSmall\b/;

/** Bakes with the pen: takes `bake` from the drawing kernel or its re-export. Only shipScene may, so
 *  a drawing cannot reach a page without the checks (the Meltdown plant once did: its own bake and
 *  cull, no registry entry, none of the checks, December 2026). */
const BAKES = /import\s*\{[^}]*\bbake\b[^}]*\}\s*from\s*'[^']*\/(monodraw|draft)'/;
const SHIP = 'figures/kit/hiddenship.ts';

/** What is wrong with the mechanics, given the figures the registry names. */
export function sourceIssues(files: Files, registered: Set<string>): string[] {
  const out: string[] = [];
  for (const [path, text] of files)
    if (path !== SHIP && !path.includes('/kit/drawing/') && BAKES.test(text))
      out.push(
        `${path} bakes with the hidden-line pen outside shipScene: build the drawing as a HiddenScene and ship it through shipScene (kit/hiddenship.ts), so every check runs on it`,
      );
  for (const [path, text] of files) {
    const m = /^figures\/([^/]+)\.ts$/.exec(path);
    if (!m || !PEN.test(text)) continue;
    if (!registered.has(m[1] ?? '')) out.push(`${path} draws with the hidden-line pen but is not in kit/hiddenline.ts`);
  }
  for (const id of registered) {
    const path = `figures/${id}.ts`;
    const text = files.get(path);
    if (text === undefined) {
      out.push(`kit/hiddenline.ts names figure ${id}, but ${path} does not exist`);
      continue;
    }
    if (!/export const ready\b/.test(text))
      out.push(`${path} does not export ready: its first frame cannot draw the baked numbers`);
    if (!/\bdrawBaked\(|\bpreloadSmall\(/.test(text))
      out.push(`${path} does not draw the baked numbers (drawBaked or preloadSmall)`);
    if (!/\bframeCamera\(|\bpaintSmall\(/.test(text))
      out.push(`${path} frames its camera its own way: use frameCamera (kit/hiddenview.ts)`);
  }
  const bake = files.get('pages/baked/[scene].json.ts') ?? '';
  if (!/\bHIDDEN\b/.test(bake) || !/\bshipScene\(/.test(bake))
    out.push('pages/baked/[scene].json.ts does not bake every scene of kit/hiddenline.ts through shipScene');
  const start = ['figures/kit/hiddenline.ts', ...[...registered].map((id) => `figures/${id}.ts`)];
  for (const path of reach(files, start))
    for (const [re, why] of FORBIDDEN) if (re.test(files.get(path) ?? '')) out.push(`${path}: ${why}`);
  return out;
}
