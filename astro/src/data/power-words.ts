import { powerPack, type PowerCard, type PowerKind } from '../lib/games/pits/power-cards';

/** What each power card of Meltdown is called and does: `does` stands beside the card in your hand, `rule`
 *  in the rulebook's list. */

const WORDS: Record<PowerKind, { name: string; does: string; rule: string }> = {
  minus: {
    name: 'Minus',
    does: 'Comes off the reactor before your card lands.',
    rule: 'Takes 1, 2, 3, 4 or 5 off the reactor before your card lands. It never goes below 0.',
  },
  half: {
    name: 'Half',
    does: 'Halves the reactor, rounded down, before your card lands.',
    rule: 'Halves the reactor before your card lands, rounded down: 19 becomes 9.',
  },
  double: {
    name: 'Double',
    does: 'Your card counts twice. An ace counts 2.',
    rule: 'Your card counts twice. An ace counts 2.',
  },
  skip: {
    name: 'Skip',
    does: 'The next player misses their turn.',
    rule: 'The next player misses their turn. With two players left, you go again.',
  },
  blank: {
    name: 'Blank',
    does: 'Your card counts for any number from 1 to 10. You choose.',
    rule: 'Your card counts for any number from 1 to 10, whatever is printed on it. You choose once you have picked a reactor.',
  },
  full: {
    name: 'Instant 21',
    does: 'Your card takes the reactor to exactly 21, whatever it reads.',
    rule: 'Your card takes the reactor to exactly 21, whatever it reads. The meltdown can still be passed on.',
  },
  life: {
    name: 'Extra life',
    does: 'You gain a life.',
    rule: 'You gain a life. There is no limit on lives.',
  },
};

export const powerName = (c: Pick<PowerCard, 'kind' | 'n'>): string => (c.kind === 'minus' ? `Minus ${c.n}` : WORDS[c.kind].name);
export const powerDoes = (c: PowerCard): string =>
  c.kind === 'minus' ? `Takes ${c.n} off the reactor before your card lands.` : WORDS[c.kind].does;

export interface PowerFace {
  card: PowerCard;
  name: string;
  rule: string;
  /** How many stand in the deck. */
  of: number;
}

/** One line a kind, in the deck's order, with the card that stands for it (a minus 3 for the minuses). */
export const POWER_LIST: readonly PowerFace[] = (Object.keys(WORDS) as PowerKind[]).flatMap((kind) => {
  const all = powerPack().filter((c) => c.kind === kind);
  const card = all[Math.floor(all.length / 2)];
  return card ? [{ card, name: WORDS[kind].name, rule: WORDS[kind].rule, of: all.length }] : [];
});

export const POWER_TOTAL = powerPack().length;
