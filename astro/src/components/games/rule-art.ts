import type { Move } from '../../figures/kit/cards/geometry';

/** A moving mark's or label's numbers as CSS custom properties (rule-step.css reads them): how far
 *  it slides or rises, in sheet units, where its fluid starts, and how many beats it waits. */
export function moveVars(move: Move | undefined): Record<string, string> {
  if (!move) return {};
  const [dx, dy] = move.by ?? [0, 0];
  return { '--rs-dx': String(dx), '--rs-dy': String(dy), '--rs-from': String(move.from ?? 0), '--rs-beat': String(move.beat ?? 0) };
}

/** The same, as a style attribute for the Astro renderer. */
export const moveStyle = (move: Move | undefined): string =>
  Object.entries(moveVars(move))
    .map(([k, v]) => `${k}:${v};`)
    .join('');
