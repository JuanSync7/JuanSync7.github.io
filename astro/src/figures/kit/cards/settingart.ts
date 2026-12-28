import { POWER_SETTING } from './powersteps';
import { arrow, blast, card, clock, ground, groundUnder, moving, reactor } from './tutorialparts';
import type { Drawing } from './tutorial';

/** A drawing for each of the host's settings, shown behind the setting's "i": the same reactor,
 *  card, arrow, clock and blast as the rulebook, on the same sheet (100 by 56). Each draws what
 *  the setting changes at the table, and plays it where something happens. */

const BASE = 42;
/** Words under a reactor sit below the ground line, clear of it. */
const GAUGE = BASE + 10.5;
const NAME = BASE - 21;

/** A small stack of cards, the top one at (x, y). */
const stack = (x: number, y: number, n = 3, hot = false) =>
  Array.from({ length: n }, (_, i) => card(x + i * 1.6, y - i * 1.6, hot && i === n - 1)).flat();

export const SETTING_ART = {
  teams: {
    art: [
      ground(groundUnder(BASE)),
      ...reactor(11, BASE, 0.3, true),
      ...reactor(30, BASE, 0.5, true),
      ...reactor(49, BASE, 0.7, true),
      ...reactor(70, BASE, 0.2),
      ...reactor(89, BASE, 0.4),
    ],
    labels: [
      { at: [11, NAME], text: 'you' },
      { at: [30, NAME], text: 'Ana' },
      { at: [49, NAME], text: '+ health' },
      { at: [70, NAME], text: 'shared' },
      { at: [89, NAME], text: 'team 2' },
      { at: [30, GAUGE], text: 'your team, in a line', hot: true },
    ],
  },
  players: {
    art: [
      ground(groundUnder(BASE)),
      ...reactor(16, BASE, 0.3, true),
      ...reactor(39, BASE, 0.5),
      ...reactor(62, BASE, 0.2),
      ...reactor(85, BASE, 0),
    ],
    labels: [
      { at: [16, NAME], text: 'you', hot: true },
      { at: [39, NAME], text: 'Ana' },
      { at: [62, NAME], text: 'Bot 1' },
      { at: [85, NAME], text: 'open seat' },
    ],
  },
  lives: {
    art: [ground(groundUnder(BASE)), ...reactor(30, BASE, 0.4, true), ...moving(blast(70, 22, 6), { kind: 'pop' })],
    labels: [
      { at: [30, GAUGE], text: '●●●○', hot: true },
      { at: [30, NAME], text: 'your lives' },
      { at: [70, GAUGE], text: 'each blame: −1', move: { kind: 'late' } },
    ],
  },
  decks: {
    art: [...stack(24, 30, 4), ...stack(60, 30, 4)],
    labels: [
      { at: [29, 50], text: '52 cards' },
      { at: [65, 50], text: '+ 52' },
      { at: [47, 30], text: '+' },
    ],
  },
  shared: {
    art: [
      ground(groundUnder(BASE)),
      ...reactor(12, BASE, 0.3),
      ...reactor(38, BASE, 0.5, true),
      ...reactor(62, BASE, 0.2, true),
      ...reactor(88, BASE, 0.4),
    ],
    labels: [
      { at: [12, NAME], text: 'you' },
      { at: [38, NAME], text: 'shared A', hot: true },
      { at: [62, NAME], text: 'shared B', hot: true },
      { at: [88, NAME], text: 'Ana' },
      { at: [50, GAUGE], text: 'anyone plays here', hot: true },
    ],
  },
  shoe: {
    art: [
      ...stack(22, 30, 3),
      ...arrow([34, 18], [62, 18], true, -0.3),
      ...stack(70, 30, 4, true),
      ...arrow([62, 42], [34, 42], false, -0.3),
    ],
    labels: [
      { at: [25, 50], text: 'cleared' },
      { at: [74, 50], text: 'draw pile', hot: true },
      { at: [48, 8], text: 'shuffled back in', hot: true },
    ],
  },
  cut: {
    art: [...stack(40, 34, 5), ...card(52, 16, true), ...arrow([60, 16], [76, 24], true, -0.2)],
    labels: [
      { at: [52, 16], text: 'cut', hot: true },
      { at: [82, 30], text: 'reshuffle', hot: true },
      { at: [43, 52], text: 'cards left to draw' },
    ],
  },
  aces: {
    art: [...card(30, 26, true), ...arrow([38, 22], [58, 16], true, -0.2), ...arrow([38, 30], [58, 38], true, 0.2)],
    labels: [
      { at: [30, 26], text: 'A', hot: true, on: true },
      { at: [70, 14], text: 'counts 1' },
      { at: [70, 40], text: 'or 11', hot: true },
    ],
  },
  end: {
    art: [
      ground(groundUnder(BASE)),
      ...reactor(22, BASE, 0),
      ...moving(blast(22, 22, 4), { kind: 'pop' }),
      ...reactor(56, BASE, 0.3),
      ...reactor(84, BASE, 0.5),
    ],
    labels: [
      { at: [22, GAUGE], text: 'first out', hot: true },
      { at: [70, NAME], text: 'or play on' },
      { at: [70, GAUGE], text: 'last one standing' },
    ],
  },
  bots: {
    art: [
      ground(groundUnder(BASE)),
      ...reactor(12, BASE, 0.25),
      ...reactor(35, BASE, 0.45),
      ...reactor(58, BASE, 0.65),
      ...reactor(81, BASE, 0.85, true),
    ],
    labels: [
      { at: [12, GAUGE], text: 'easy' },
      { at: [35, GAUGE], text: 'medium' },
      { at: [58, GAUGE], text: 'hard' },
      { at: [81, GAUGE], text: 'impossible', hot: true },
      { at: [50, 8], text: 'how well the bots play' },
    ],
  },
  turn: {
    art: [...clock(30, 24, 11, 0.3, true), ...arrow([44, 24], [62, 24], true, -0.2), ...card(72, 24)],
    labels: [
      { at: [72, 24], text: '?', on: true },
      { at: [30, 48], text: 'your turn', hot: true },
      { at: [72, 42], text: 'a random card' },
    ],
  },
  react: {
    art: [
      ...clock(30, 24, 11, 0.6, true),
      ...arrow([44, 24], [62, 24], true, -0.2),
      ...moving(blast(74, 24, 7), { kind: 'pop' }),
    ],
    labels: [
      { at: [30, 48], text: 'to pass it on', hot: true },
      { at: [74, 44], text: 'then it lands', move: { kind: 'late' } },
    ],
  },
  chain: {
    art: [
      ...moving(blast(18, 22, 5), { kind: 'pop' }),
      ...moving(blast(48, 22, 5), { kind: 'pop', beat: 1 }),
      ...moving(blast(78, 22, 6), { kind: 'pop', beat: 2 }),
    ],
    labels: [
      { at: [18, 40], text: '×1', boxed: true, hot: true },
      { at: [48, 40], text: '×2', boxed: true, hot: true },
      { at: [78, 40], text: '×3', boxed: true, hot: true },
      { at: [48, 52], text: '−1 life, or −3', move: { kind: 'late', beat: 2 } },
    ],
  },
  playByPlay: {
    art: [...card(16, 22), ...card(16, 40, true)],
    labels: [
      { at: [16, 22], text: '7', on: true },
      { at: [16, 40], text: '3', hot: true, on: true },
      { at: [58, 22], text: 'Ana played 7 on A' },
      { at: [58, 40], text: 'Bot 1 played 3 on you', hot: true },
    ],
  },
  voteShuffle: {
    art: [...stack(20, 28, 3), ...arrow([36, 26], [60, 26], true, -0.2), ...stack(74, 28, 4, true)],
    labels: [
      { at: [23, 50], text: 'cards left' },
      { at: [48, 8], text: 'yes · yes · yes', hot: true },
      { at: [78, 50], text: 'reshuffled', hot: true },
    ],
  },
  powers: POWER_SETTING,
} satisfies Record<string, Drawing>;

export type SettingArt = keyof typeof SETTING_ART;
