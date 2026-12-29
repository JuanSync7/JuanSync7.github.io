import { cardValue } from './deck';
import type { Card } from './types';

/** Beginner hints: now and then, a line on how to play, never which card to play where. A hint is
 *  picked from what just happened to this player: a small or a big card drawn, a meltdown aimed at
 *  them, a turn that is taking a while. It comes sometimes, not every turn, and the same one is not
 *  shown twice running. */

export type HintKind = 'small' | 'big' | 'turn' | 'power' | 'fire' | 'slow';

export const HINTS: Record<HintKind, readonly string[]> = {
  small: [
    'Small cards are worth keeping. A 2, 3 or 4 can finish a reactor close to 21, or pass a meltdown on.',
    'You drew a small card. Hold on to it while you have bigger ones to play.',
  ],
  big: [
    'Big cards are easiest to play while the reactors are low. Late on, they overload.',
    'You drew a big card. Look for a reactor where it cannot reach 21.',
  ],
  turn: [
    'Before you play, work out what each reactor would read after your card.',
    'A reactor on 11 is the easiest to finish: any ten or face card does it. Try not to leave your own there.',
    'Try to remember how many small cards have gone. It tells you which totals are safe.',
    'Leaving a rival’s reactor one card short of 21 sets it up for whoever plays next.',
  ],
  power: [
    'A power card goes with a card, not instead of one. Tap it first, then play your card.',
    'A power card can change what a reactor reads. Check the gauge with it on and with it off.',
    'A used power card is replaced at once, so there is little to gain by saving one.',
  ],
  fire: [
    'A meltdown is aimed at you. A card that takes another reactor to exactly 21 passes it on.',
    'You do not have to pass it. With lives to spare, taking the hit keeps your good cards.',
  ],
  slow: [
    'Stuck? Look for a reactor your card leaves far from 21.',
    'Stuck? Your own reactor is safest on a total few cards can finish.',
  ],
};

/** What a player's last moment was, for picking a hint. */
export interface HintMoment {
  /** The cards that have just come into the hand. */
  drawn: readonly Card[];
  /** It is now this player's turn (and was not a moment ago). */
  turn: boolean;
  /** They hold a power card they may use. */
  power?: boolean;
  /** A meltdown has just been aimed at this player. */
  fire: boolean;
  /** This player's turn has run long. */
  slow: boolean;
}

/** What the hints remember: how many turns since the last one, and which line came last. */
export interface HintMemory {
  quiet: number;
  last: string | null;
  shown: number;
}

export const freshMemory = (): HintMemory => ({ quiet: 0, last: null, shown: 0 });

/** How many of a player's turns pass between hints at least, and how often a turn that may have
 *  one does. A slow turn and a meltdown aimed at a beginner always may. */
const GAP = 2;
const CHANCE = 0.45;

/** The hint for this moment (null for none) and what the hints remember after it. `roll` is a
 *  number in [0, 1) from the caller's random source. */
export function pickHint(m: HintMoment, mem: HintMemory, roll: number): { text: string | null; mem: HintMemory } {
  const kind: HintKind | null = m.fire
    ? 'fire'
    : m.slow
      ? 'slow'
      : m.turn && m.drawn.some((c) => cardValue(c.rank) <= 4)
        ? 'small'
        : m.turn && m.drawn.some((c) => cardValue(c.rank) >= 9)
          ? 'big'
          : m.turn
            ? 'turn'
            : null;
  if (!kind) return { text: null, mem };
  const urgent = kind === 'fire' || kind === 'slow';
  // The first turn always gets one; after that, only some turns, and never two close together.
  if (!urgent && mem.shown > 0 && (mem.quiet < GAP || roll >= CHANCE)) return { text: null, mem: { ...mem, quiet: mem.quiet + 1 } };
  const lines = (m.power && kind === 'turn' ? [...HINTS.power, ...HINTS.turn] : HINTS[kind]).filter((t) => t !== mem.last);
  const text = lines[Math.floor(roll * lines.length) % lines.length] ?? HINTS[kind][0] ?? '';
  return { text, mem: { quiet: 0, last: text, shown: mem.shown + 1 } };
}
