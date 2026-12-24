import { spineLayout } from './spine';
import type { BinderBox } from './types';

/** A binder is as thick as its title needs (spine.ts): one to three lines, so a shelf varies the
 *  way a real one does, and about ten stand on a level, room for the twenty a kind will reach. Its
 *  height varies a little too; the tallest plus its hover lift stays inside the lowest shelf's
 *  clear height (144). Kept apart from the plate's registry so the spine check can run it in Node. */
export const HEIGHTS = [138, 135, 132];
const FILLS = ['a', 'b', 'a', 'c'] as const;
const GAP = 2;

/** Where binders may stand: the run's left and right ends and each level's board, plate units. */
export interface Run {
  from: number;
  to: number;
  rows: readonly number[];
}

/** Stands a shelf's binders left to right, top shelf first, the way a person files them. A
 *  shelf holds what fits; the archive never lets a binder hang past the run. */
export function shelveOn(pieces: readonly { title: string; slug: string }[], run: Run): BinderBox[] {
  const out: BinderBox[] = [];
  let row = 0;
  let x = run.from;
  for (let i = 0; i < pieces.length; i++) {
    const h = HEIGHTS[(i * 5) % HEIGHTS.length];
    const spine = spineLayout(pieces[i].title, h, pieces[i].slug);
    const w = spine.width;
    if (x + w > run.to) {
      row += 1;
      x = run.from;
    }
    if (row >= run.rows.length) break;
    out.push({ x, y: run.rows[row] - h, w, h, fill: FILLS[i % FILLS.length], lines: spine.lines });
    x += w + GAP;
  }
  return out;
}
