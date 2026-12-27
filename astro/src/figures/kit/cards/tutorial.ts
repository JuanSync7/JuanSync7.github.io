import type { Mark } from './geometry';
import { POWER_STEPS } from './powersteps';
import { arrow, blast, card, clock, ground, groundUnder, moving, reactor, type Label } from './tutorialparts';

/** The rulebook's drawings, one a step: what is drawn, and the words set over it. Each is a sheet
 *  100 wide and 56 tall, drawn with the same reactor, card, arrow, clock and blast. A drawing plays
 *  its step on a loop (rule-step.css): the card slides into its reactor, the fluid rises, and what
 *  follows pops in. Still, each is the whole step at once. */

export interface Drawing {
  art: Mark[];
  labels: Label[];
}

const BASE = 40;
/** A gauge's boxed reading sits on the ground line (its box hides it); a plain word under a
 *  reactor sits below the line, clear of it; a name sits above the reactor, clear of a card coming in. */
const GAUGE = BASE + 7;
const UNDER = BASE + 10.5;
const NAME = BASE - 23;

export const TUTORIAL = {
  plant: {
    art: [
      ground(groundUnder(BASE)),
      ...reactor(16, BASE, 0.3, true),
      ...reactor(39, BASE, 0.5),
      ...reactor(61, BASE, 0.15),
      ...reactor(84, BASE, 0.6),
    ],
    labels: [
      { at: [16, NAME], text: 'yours', hot: true },
      { at: [39, NAME], text: 'shared' },
      { at: [61, NAME], text: 'shared' },
      { at: [84, NAME], text: 'theirs' },
      { at: [16, GAUGE], text: '6', boxed: true },
      { at: [39, GAUGE], text: '10', boxed: true },
      { at: [61, GAUGE], text: '3', boxed: true },
      { at: [84, GAUGE], text: '13', boxed: true },
    ],
  },
  play: {
    art: [
      ground(groundUnder(BASE), 40, 96),
      ...arrow([24, 22], [58, 22], true, -0.2),
      ...reactor(68, BASE, 0.67, true, 0.43),
      ...moving(card(18, 24, true), { kind: 'slide', by: [50, 3] }),
    ],
    labels: [
      { at: [18, 24], text: '5', hot: true, on: true, move: { kind: 'slide', by: [50, 3] } },
      { at: [18, 36], text: 'your card' },
      { at: [68, NAME], text: 'any reactor' },
      { at: [68, GAUGE], text: '9 → 14', boxed: true },
    ],
  },
  meltdown: {
    art: [
      ground(groundUnder(BASE)),
      ...arrow([17, 22], [36, 22], true, -0.2),
      ...reactor(46, BASE, 1, true, 0.62),
      ...moving(arrow([55, 30], [74, 20], true, -0.2), { kind: 'late' }),
      ...moving(blast(84, 18, 7), { kind: 'pop' }),
      ...moving(card(12, 24, true), { kind: 'slide', by: [34, 3] }),
    ],
    labels: [
      { at: [12, 24], text: '8', hot: true, on: true, move: { kind: 'slide', by: [34, 3] } },
      { at: [46, GAUGE], text: '13 → 21', boxed: true, hot: true },
      { at: [46, NAME], text: 'their reactor' },
      { at: [84, 34], text: 'they are blamed', hot: true, move: { kind: 'late' } },
    ],
  },
  pass: {
    art: [
      ground(groundUnder(BASE)),
      ...reactor(16, BASE, 1, true),
      ...clock(40, 14, 6, 0.6, true),
      ...arrow([46, 34], [60, 34], true, 0),
      ...reactor(70, BASE, 1, true, 0.71),
      ...moving(arrow([79, 30], [86, 20], true, -0.2), { kind: 'late' }),
      ...moving(blast(89, 13, 5), { kind: 'pop' }),
      ...moving(card(40, 34, true), { kind: 'slide', by: [30, -7] }),
    ],
    labels: [
      { at: [16, NAME], text: 'yours: 21', hot: true },
      { at: [40, 34], text: '6', hot: true, on: true, move: { kind: 'slide', by: [30, -7] } },
      { at: [70, GAUGE], text: '15 → 21', boxed: true, hot: true },
      { at: [70, NAME], text: 'another reactor' },
      { at: [16, UNDER], text: 'aimed at you', hot: true },
    ],
  },
  overload: {
    art: [
      ground(groundUnder(BASE)),
      ...arrow([20, 22], [42, 22], true, -0.2),
      ...reactor(52, BASE, 1, true, 0.71),
      ...moving(blast(52, 14, 6), { kind: 'pop' }),
      ...moving(arrow([44, 12], [22, 8], true, -0.15), { kind: 'late' }),
      ...moving(card(14, 24, true), { kind: 'slide', by: [38, 3] }),
    ],
    labels: [
      { at: [14, 24], text: 'K', hot: true, on: true, move: { kind: 'slide', by: [38, 3] } },
      { at: [52, GAUGE], text: '15 → 25', boxed: true, hot: true },
      { at: [52, UNDER + 3], text: 'anyone’s reactor' },
      { at: [14, 6], text: 'you are blamed', hot: true, move: { kind: 'late' } },
      { at: [82, UNDER], text: 'past 21 = overload' },
    ],
  },
  chain: {
    art: [
      ground(groundUnder(BASE)),
      ...reactor(14, BASE, 1, true),
      ...arrow([22, 24], [36, 24], true, -0.2),
      ...reactor(46, BASE, 1, true),
      ...arrow([54, 24], [68, 24], true, -0.2),
      ...reactor(78, BASE, 1, true),
      ...moving(blast(14, 14, 4), { kind: 'pop' }),
      ...moving(blast(46, 14, 4), { kind: 'pop', beat: 1 }),
      ...moving(blast(78, 14, 5), { kind: 'pop', beat: 2 }),
    ],
    labels: [
      { at: [14, GAUGE], text: '×1', boxed: true, hot: true },
      { at: [46, GAUGE], text: '×2', boxed: true, hot: true },
      { at: [78, GAUGE], text: '×3', boxed: true, hot: true },
      { at: [29, 31], text: 'passed' },
      { at: [61, 31], text: 'passed' },
      { at: [90, 30], text: 'lands', hot: true, move: { kind: 'late', beat: 2 } },
    ],
  },
  clocks: {
    art: [...clock(24, 20, 10, 0.7), ...clock(76, 20, 10, 0.25, true), ...card(24, 42), ...blast(76, 42, 5)],
    labels: [
      { at: [24, 5], text: 'your turn' },
      { at: [76, 5], text: 'time to react', hot: true },
      { at: [24, 42], text: '?', on: true },
      { at: [24, 52], text: 'a random card is played' },
      { at: [76, 52], text: 'the blame lands', hot: true },
    ],
  },
  wasted: {
    art: [
      ground(groundUnder(BASE)),
      ...reactor(20, BASE, 0.4),
      ...reactor(50, BASE, 0),
      ...reactor(80, BASE, 0.7),
      ...moving(blast(50, 20, 4), { kind: 'pop' }),
    ],
    labels: [
      { at: [50, BASE - 6], text: 'wasted', hot: true, boxed: true, move: { kind: 'late' } },
      { at: [50, UNDER], text: 'no lives left' },
      { at: [20, UNDER], text: '●●○' },
      { at: [80, UNDER], text: '●○○' },
    ],
  },
  teams: {
    art: [
      ground(groundUnder(BASE)),
      ...reactor(11, BASE, 0.3, true),
      ...reactor(29, BASE, 0.5, true),
      ...reactor(50, BASE, 0.2),
      ...reactor(71, BASE, 0.4),
      ...reactor(89, BASE, 0.6),
    ],
    labels: [
      { at: [11, NAME], text: 'you', hot: true },
      { at: [29, NAME], text: 'mate', hot: true },
      { at: [50, NAME], text: 'shared' },
      { at: [71, NAME], text: 'Ana' },
      { at: [89, NAME], text: 'Ben' },
      { at: [11, GAUGE], text: '1st', boxed: true },
      { at: [29, GAUGE], text: '3rd', boxed: true },
      { at: [71, GAUGE], text: '2nd', boxed: true },
      { at: [89, GAUGE], text: '4th', boxed: true },
    ],
  },
  health: {
    art: [
      ground(groundUnder(BASE)),
      ...reactor(20, BASE, 1, true, 0.62),
      ...moving(arrow([29, 22], [44, 22], true, -0.2), { kind: 'late' }),
      ...reactor(66, BASE, 1, false, 0.62),
      ...moving(blast(88, 22, 6), { kind: 'pop' }),
    ],
    labels: [
      { at: [20, NAME], text: 'your health silo', hot: true },
      { at: [20, GAUGE], text: '21', boxed: true },
      { at: [50, 22], text: '+1 ♥', hot: true, move: { kind: 'late' } },
      { at: [66, NAME], text: 'theirs' },
      { at: [66, GAUGE], text: '21', boxed: true },
      { at: [88, 40], text: '−1 ♥', move: { kind: 'late' } },
    ],
  },
  ...POWER_STEPS,
} satisfies Record<string, Drawing>;

export type TutorialStep = keyof typeof TUTORIAL;
