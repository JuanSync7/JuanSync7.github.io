import type { Drawing } from '../cards/tutorial';
import { arrow, clock, moving } from '../cards/tutorialparts';
import { cross, jobAt, meter, phone, screen } from './parts';

/** Officemania's rulebook drawings, one a step, on the rulebook's sheet (100 wide, 56 tall) and in
 *  its hand: a phone and its tray of tasks, the office screen, the CEO meter, an arrow, a clock.
 *  Each plays its step on the rulebook's loop (rule-step.css) and is the whole step when still. */

const MID = 27;
/** Words under a phone, and over one. */
const UNDER = 49;
const OVER = 7;

export const OFFICE_TUTORIAL = {
  join: {
    art: [
      ...screen(30, 24, 44, 24, 44),
      ...phone(72, MID, 0),
      ...phone(90, MID, 0),
      ...arrow([64, 16], [53, 18], true, -0.2),
    ],
    labels: [
      { at: [30, OVER], text: 'the office screen' },
      { at: [30, 24], text: 'K7M2Q', hot: true, boxed: true, on: true },
      { at: [81, UNDER], text: 'a phone each' },
    ],
  },
  desk: {
    art: [...phone(28, MID, 3, true), ...arrow([62, jobAt(28, MID, 1)[1]], [40, jobAt(28, MID, 1)[1]], false, 0)],
    labels: [
      { at: [28, OVER], text: 'your desk', hot: true },
      { at: [76, jobAt(28, MID, 1)[1]], text: 'three tasks' },
      { at: [28, UNDER], text: 'mail · chat · staff' },
    ],
  },
  pair: {
    art: [
      ...phone(18, MID, 3, false, 0),
      ...phone(82, MID, 3, false, 0),
      ...moving(arrow([30, 20], [70, 20], true, -0.15), { kind: 'late' }),
    ],
    labels: [
      { at: [18, UNDER], text: 'knows' },
      { at: [82, UNDER], text: 'does' },
      { at: [50, 13], text: '“it is 44581”', hot: true, move: { kind: 'late' } },
    ],
  },
  together: {
    art: [
      ...phone(42, MID, 0),
      ...phone(58, MID, 0),
      ...arrow([16, MID], [31, MID], true, 0),
      ...arrow([84, MID], [69, MID], true, 0),
    ],
    labels: [
      { at: [50, OVER], text: 'side by side', hot: true },
      { at: [42, MID], text: 'half', on: true },
      { at: [58, MID], text: 'half', on: true },
    ],
  },
  meter: {
    art: [...screen(50, 24, 76, 28, 46), ...meter(20, 26, 60, 0.62, 0.8), ...clock(80, 17, 3.2, 0.4)],
    labels: [
      { at: [34, 18], text: 'CEO meter', on: true },
      { at: [68, 35], text: 'target', hot: true, on: true },
      { at: [50, 52], text: 'fill it before the quarter ends' },
    ],
  },
  timed: {
    art: [
      ...phone(26, MID, 3, false, 1),
      ...clock(60, MID, 7, 0.2, true),
      ...moving(arrow([69, MID], [76, MID], true, 0), { kind: 'late' }),
    ],
    labels: [
      { at: [26, OVER], text: 'a timed task' },
      { at: [60, 42], text: 'runs out' },
      { at: [89, MID], text: 'meter falls', hot: true, move: { kind: 'late' } },
    ],
  },
  selfish: {
    art: [
      ...phone(20, MID, 3, false, 2),
      ...phone(80, MID, 3, false, 0),
      ...moving(arrow([32, 34], [68, 22], true, -0.15), { kind: 'late' }),
    ],
    labels: [
      { at: [20, UNDER], text: 'credit for you', hot: true },
      { at: [80, UNDER], text: 'a chore for them', move: { kind: 'late' } },
      { at: [50, OVER], text: 'a selfish task' },
    ],
  },
  fold: {
    art: [...screen(50, 22, 60, 26, 42), ...cross(36, 22, 4), ...moving(cross(50, 22, 4), { kind: 'pop' })],
    labels: [
      { at: [69, 22], text: 'missed', hot: true, on: true },
      { at: [50, 51], text: 'the company folds', hot: true, move: { kind: 'late' } },
    ],
  },
} as const satisfies Record<string, Drawing>;

export type OfficeArt = keyof typeof OFFICE_TUTORIAL;
