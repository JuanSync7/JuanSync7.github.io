import type { PlantSheet } from '../../../figures/kit/cards/plantsheet';
import type { Seating } from '../../../lib/games/pits/seating';
import { lineTags, seatTags, type SeatTag } from '../../../lib/games/seat-tag';

/** Name tags face out of the table (lib/games/seat-tag.ts): a front seat's under its gauge, or this
 *  far under its floor with no gauge (in the foot's half-widths); a seat at either end's beside its
 *  vessel, this far out. */
const SIDE_TAG = 1.35;
/** How far a tag in a team's line reaches back over its own silo, in the foot's half-widths. */
const LEAN = 0.35;

export interface StageTags {
  /** By place on the sheet. */
  seats: SeatTag[];
  /** By a team's edge; none without teams. */
  health: SeatTag[];
}

export function stageTags(sheet: PlantSheet, seating: Seating, drop: number): StageTags {
  if (!seating.teams.length) return { seats: seatTags(sheet.seats, sheet.foot * SIDE_TAG, sheet.foot * drop), health: [] };
  const size = seating.places / seating.teams.length;
  const seats: SeatTag[] = [];
  const health: SeatTag[] = [];
  seating.teams.forEach((_, edge) => {
    const [own, silo] = [sheet.seats.slice(edge * size, (edge + 1) * size), sheet.health[edge]];
    // A team's shared silo stands between the plant's middle and its line, so out is away from it.
    const inner = sheet.shared[edge]?.floor ?? sheet.store;
    const tags = lineTags(silo ? [...own, silo] : own, inner, sheet.foot, sheet.foot * LEAN);
    seats.push(...tags.slice(0, own.length));
    health.push(...tags.slice(own.length));
  });
  return { seats, health };
}
