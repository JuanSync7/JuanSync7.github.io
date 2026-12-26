import { CONFIG } from '../../../lib/games/officemania/src/engine/config';

/** An office held in one page with no network: how many phones the page holds, and how many bots sit down. */
export interface Mode {
  /** Where the page keeps this mode's office code and seats, so two modes never share a seat. */
  kept: string;
  phones: number;
  bots: number;
}

/** A practice office: your phone, and bots at the other desks. */
export const SOLO: Mode = { kept: 'officemania:solo', phones: 1, bots: CONFIG.bots.solo_bots };

/** A table of phones: one person plays every phone, to try a task from both ends. Bots can be added in the company setup. */
export function table(phones: number = CONFIG.page.table_phones): Mode {
  const n = Math.max(CONFIG.players.min, Math.min(CONFIG.players.max, phones));
  return { kept: `officemania:table${n}`, phones: n, bots: 0 };
}
