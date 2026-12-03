import type { Mark } from './geometry';
import { arrow, blast, card, clock, ground, reactor, type Label } from './tutorialparts';

/** The rulebook's drawings, one a step: what is drawn, and the words set over it. Each is a sheet
 *  100 wide and 56 tall, drawn with the same reactor, card, arrow, clock and blast. */

export interface Drawing {
  art: Mark[];
  labels: Label[];
}

const BASE = 40;
const GAUGE = BASE + 7.5;
const NAME = BASE - 19;

export const TUTORIAL = {
  plant: {
    art: [
      ground(BASE + 5),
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
      ground(BASE + 5, 40, 96),
      ...card(18, 24, true),
      ...arrow([24, 22], [58, 22], true, -0.2),
      ...reactor(68, BASE, 0.67, true),
    ],
    labels: [
      { at: [18, 24], text: '5', hot: true },
      { at: [18, 36], text: 'your card' },
      { at: [68, NAME], text: 'any reactor' },
      { at: [68, GAUGE], text: '9 → 14', boxed: true },
    ],
  },
  meltdown: {
    art: [
      ground(BASE + 5),
      ...card(12, 24, true),
      ...arrow([17, 22], [36, 22], true, -0.2),
      ...reactor(46, BASE, 1, true),
      ...arrow([55, 30], [74, 20], true, -0.2),
      ...blast(84, 18, 7),
    ],
    labels: [
      { at: [12, 24], text: '8', hot: true },
      { at: [46, GAUGE], text: '13 → 21', boxed: true, hot: true },
      { at: [46, NAME], text: 'their reactor' },
      { at: [84, 34], text: 'they are blamed', hot: true },
    ],
  },
  pass: {
    art: [
      ground(BASE + 5),
      ...reactor(16, BASE, 1, true),
      ...clock(40, 14, 6, 0.6, true),
      ...card(40, 34, true),
      ...arrow([46, 34], [60, 34], true, 0),
      ...reactor(70, BASE, 1, true),
      ...arrow([79, 30], [90, 20], true, -0.2),
      ...blast(93, 14, 5),
    ],
    labels: [
      { at: [16, NAME], text: 'yours: 21', hot: true },
      { at: [40, 34], text: '6', hot: true },
      { at: [70, GAUGE], text: '15 → 21', boxed: true, hot: true },
      { at: [70, NAME], text: 'another reactor' },
      { at: [16, GAUGE], text: 'aimed at you', hot: true },
    ],
  },
  overload: {
    art: [
      ground(BASE + 5),
      ...card(14, 24, true),
      ...arrow([20, 22], [42, 22], true, -0.2),
      ...reactor(52, BASE, 1, true),
      ...blast(52, 14, 6),
      ...arrow([44, 12], [22, 8], true, -0.15),
    ],
    labels: [
      { at: [14, 24], text: 'K', hot: true },
      { at: [52, GAUGE], text: '15 → 25', boxed: true, hot: true },
      { at: [14, 6], text: 'you are blamed', hot: true },
      { at: [80, GAUGE], text: 'past 21' },
    ],
  },
  clocks: {
    art: [...clock(24, 20, 10, 0.7), ...clock(76, 20, 10, 0.25, true), ...card(24, 42), ...blast(76, 42, 5)],
    labels: [
      { at: [24, 5], text: 'your turn' },
      { at: [76, 5], text: 'time to react', hot: true },
      { at: [24, 42], text: '?' },
      { at: [24, 52], text: 'a random card is played' },
      { at: [76, 52], text: 'the blame lands', hot: true },
    ],
  },
  wasted: {
    art: [
      ground(BASE + 5),
      ...reactor(20, BASE, 0.4),
      ...reactor(50, BASE, 0),
      ...reactor(80, BASE, 0.7),
      ...blast(50, 20, 4),
    ],
    labels: [
      { at: [50, BASE - 6], text: 'wasted', hot: true, boxed: true },
      { at: [50, GAUGE], text: 'no lives left' },
      { at: [20, GAUGE], text: '●●○' },
      { at: [80, GAUGE], text: '●○○' },
    ],
  },
} satisfies Record<string, Drawing>;

export type TutorialStep = keyof typeof TUTORIAL;
