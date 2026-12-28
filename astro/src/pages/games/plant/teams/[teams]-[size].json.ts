import type { APIRoute, GetStaticPaths } from 'astro';
import { bakeTeams } from '../../../../figures/kit/cards/plantbake';
import { mostPerTeam } from '../../../../lib/games/pits/teams';
import { LIMITS } from '../../../../lib/games/pits/types';

/** Meltdown's plant for each team battle the table seats: how many teams, and how many to a team. */

const layouts = LIMITS.teams.flatMap((teams) =>
  Array.from({ length: Math.max(0, mostPerTeam(teams) - LIMITS.teamSize[0] + 1) }, (_, i) => ({ teams, size: LIMITS.teamSize[0] + i })),
);

export const getStaticPaths = (() =>
  layouts.map(({ teams, size }) => ({ params: { teams: String(teams), size: String(size) } }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ params }) => {
  const [teams, size] = [Number(params.teams), Number(params.size)];
  if (!layouts.some((l) => l.teams === teams && l.size === size)) return new Response('no such plant', { status: 404 });
  return new Response(JSON.stringify(bakeTeams(teams, size)), { headers: { 'Content-Type': 'application/json' } });
};
