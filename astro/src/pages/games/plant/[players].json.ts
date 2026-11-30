import type { APIRoute, GetStaticPaths } from 'astro';
import { bakePlant } from '../../../figures/kit/cards/plantbake';
import { LIMITS } from '../../../lib/games/pits/types';

/** Meltdown's plant for each number of players, worked out once at the build (the model, its
 *  clash check and its hidden lines), so a player's browser only fetches a drawing and draws it. */

const [fewest, most] = LIMITS.players;

export const getStaticPaths = (() =>
  Array.from({ length: most - fewest + 1 }, (_, i) => ({ params: { players: String(fewest + i) } }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ params }) => {
  const players = Number(params.players);
  if (!Number.isInteger(players) || players < fewest || players > most) return new Response('no such plant', { status: 404 });
  return new Response(JSON.stringify(bakePlant(players)), { headers: { 'Content-Type': 'application/json' } });
};
