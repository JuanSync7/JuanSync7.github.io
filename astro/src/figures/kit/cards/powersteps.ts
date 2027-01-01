import type { Mark } from './geometry';
import type { Drawing } from './tutorial';
import { arrow, card, ground, groundUnder, moving, reactor } from './tutorialparts';

/** The rulebook's and the settings' drawings of the power cards, on the same sheet as the rest (100 by
 *  56). A power card is a card with a clipped frame inside it, as its face is. */

const BASE = 40;
const GAUGE = BASE + 7;
const NAME = BASE - 23;

/** A power card, its middle at (cx, cy). Its sign is a label. */
function power(cx: number, cy: number, hot = false): Mark[] {
  const [l, t, r, b, c] = [cx - 3, cy - 4.6, cx + 3, cy + 4.6, 1.2];
  const ring = `M${l + c} ${t}H${r - c}L${r} ${t + c}V${b - c}L${r - c} ${b}H${l + c}L${l} ${b - c}V${t + c}Z`;
  return [...card(cx, cy, hot), { d: ring, role: 'hatch', accent: hot }];
}

export const POWER_STEPS = {
  powers: {
    art: [
      ground(groundUnder(BASE), 46, 96),
      ...arrow([34, 20], [60, 21], true, -0.2),
      ...reactor(71, BASE, 1, true, 0.9),
      ...moving(card(13, 24, true), { kind: 'slide', by: [58, 3] }),
      ...moving(power(26, 24, true), { kind: 'slide', by: [45, 3] }),
    ],
    labels: [
      { at: [13, 24], text: '6', hot: true, on: true, move: { kind: 'slide', by: [58, 3] } },
      { at: [26, 24], text: '−4', hot: true, on: true, move: { kind: 'slide', by: [45, 3] } },
      { at: [20, 38], text: 'card + power card' },
      { at: [71, NAME], text: '19 − 4 + 6' },
      { at: [71, GAUGE], text: '19 → 21', boxed: true, hot: true },
    ],
  },
  swap: {
    art: [
      ...power(18, 26),
      ...arrow([25, 26], [40, 26], false, 0),
      ...card(47, 27.6),
      ...card(48.6, 26),
      ...arrow([57, 26], [73, 26], true, 0),
      ...moving(power(82, 26, true), { kind: 'late' }),
    ],
    labels: [
      { at: [18, 26], text: '−1', on: true },
      { at: [18, 40], text: 'yours' },
      { at: [48, 40], text: 'power deck' },
      { at: [82, 26], text: '×2', hot: true, on: true, move: { kind: 'late' } },
      { at: [82, 40], text: 'next turn', hot: true, move: { kind: 'late' } },
      { at: [50, 9], text: 'swap it, then play a card as usual' },
    ],
  },
} satisfies Record<string, Drawing>;

export const POWER_SETTING: Drawing = {
  art: [...card(14, 26), ...card(25, 26), ...card(36, 26), ...card(47, 26), ...power(80, 26, true)],
  labels: [
    { at: [14, 26], text: '7', on: true },
    { at: [25, 26], text: 'K', on: true },
    { at: [36, 26], text: '3', on: true },
    { at: [47, 26], text: 'A', on: true },
    { at: [63.5, 26], text: '+' },
    { at: [80, 26], text: '÷2', hot: true, on: true },
    { at: [30, 41], text: 'your hand' },
    { at: [80, 41], text: 'a power card', hot: true },
  ],
};
