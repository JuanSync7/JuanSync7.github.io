import type { APIRoute, GetStaticPaths } from 'astro';
import { packBaked } from '../../figures/kit/bakedio';
import { linesOnly } from '../../figures/kit/bakedplates';
import { HIDDEN } from '../../figures/kit/hiddenline';
import { shipScene } from '../../figures/kit/hiddenship';

/** Each hidden-line scene (kit/hiddenline.ts), worked out once at the build: its edges and
 *  silhouettes seen from the one direction, every stretch of line a still plate hides removed, and
 *  its plates merged. A visitor's browser fetches the numbers and only draws them (`loadBaked`,
 *  kit/bakedio.ts). The hidden-line checks run here too (kit/hiddenship.ts): a scene whose parts
 *  clash, whose cables break the rule, that leaves its frame, that would show a hidden line or
 *  sinks a detail fails the build, not a page. A big scene ships its lines only (`plates: false`):
 *  the page merges its plates from the sketch in a few milliseconds (kit/bakedplates.ts). */

export const getStaticPaths = (() =>
  Object.keys(HIDDEN).map((scene) => ({ params: { scene } }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ params }) => {
  const scene = params.scene === undefined ? undefined : HIDDEN[params.scene];
  if (!scene) return new Response('no such scene', { status: 404 });
  const { baked, findings } = shipScene(scene);
  if (findings.length) throw new Error(`hidden-line scene ${params.scene}:\n  ${findings.join('\n  ')}`);
  const body = JSON.stringify(packBaked(scene.plates ? baked : linesOnly(baked)));
  return new Response(body, { headers: { 'Content-Type': 'application/json' } });
};
