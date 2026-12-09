import type { APIRoute, GetStaticPaths } from 'astro';
import { bakePlant } from '../../../figures/kit/cards/plantbake';
import { LIMITS } from '../../../lib/games/pits/types';

/** Meltdown's plant for each number of players and of shared reactors, worked out once at the build
 *  (the model, its clash check and its hidden lines), so a player's browser only fetches a drawing
 *  and draws it. */

const span = ([lo, hi]: readonly [number, number]): number[] => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);

export const getStaticPaths = (() =>
  span(LIMITS.players).flatMap((players) =>
    span(LIMITS.shared).map((shared) => ({ params: { players: String(players), shared: String(shared) } })),
  )) satisfies GetStaticPaths;

export const GET: APIRoute = ({ params }) => {
  const [players, shared] = [Number(params.players), Number(params.shared)];
  const fits = (n: number, [lo, hi]: readonly [number, number]): boolean => Number.isInteger(n) && n >= lo && n <= hi;
  if (!fits(players, LIMITS.players) || !fits(shared, LIMITS.shared))
    return new Response('no such plant', { status: 404 });
  return new Response(JSON.stringify(bakePlant(players, shared)), { headers: { 'Content-Type': 'application/json' } });
};
