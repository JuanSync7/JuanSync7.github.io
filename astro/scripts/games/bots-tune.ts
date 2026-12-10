// The tournament that tunes Meltdown's bot levels: one seat plays at a level (or at random), the
// other three are medium bots (or `--rest=hard`), and every table is dealt from the same seeds for
// every level. It prints how often that seat lost: a fair seat at a table of four loses about 25%
// of rounds. Change a knob in LEVELS (src/lib/games/pits/bot-rules.ts) or THINK (think.ts), run
// this, and read the table. The impossible bot searches every move, so it is slow: about a
// minute for every 300 rounds.
// Usage: npx tsx scripts/games/bots-tune.ts [tables=1000] [--shared=2] [--lives=3] [--rest=medium]
import { actFor } from '../../src/lib/games/pits/auto';
import { botMove, toAct } from '../../src/lib/games/pits/bot';
import { seededRng } from '../../src/lib/games/pits/deck';
import { choose, newGame, play } from '../../src/lib/games/pits/engine';
import { BOT_LEVELS, DEFAULT_SETTINGS, type BotLevel } from '../../src/lib/games/pits/types';

export type Seat = BotLevel | 'random';

/** One round from a seed: seat 0 plays as `me`, the rest as `rest`. Who lost (first out). */
export function round(seed: number, me: Seat, rest: BotLevel, shared = 2, lives = 3): string | null {
  const r = seededRng(seed);
  const g = newGame(
    { ...DEFAULT_SETTINGS, lives, shared },
    [0, 1, 2, 3].map((i) => ({ id: `p${i}`, name: `P${i}` })),
    r,
  );
  for (let n = 0; g.phase !== 'over' && n < 5000; n++) {
    const pid = toAct(g) ?? '';
    const level = pid === 'p0' ? me : rest;
    const move = level === 'random' ? null : botMove(g, pid, r, level);
    if (move?.t === 'play') play(g, pid, move.card, move.pit, move.ace, r);
    else if (move?.t === 'choose') choose(g, pid, move.victim, r);
    else actFor(g, r);
  }
  return g.loser;
}

/** How often seat 0 loses at each of `seats`, over `tables` rounds against `rest` bots. */
export function lossRates(
  tables: number,
  shared = 2,
  lives = 3,
  seats: readonly Seat[] = ['random', ...BOT_LEVELS],
  rest: BotLevel = 'medium',
): Partial<Record<Seat, number>> {
  const out: Partial<Record<Seat, number>> = {};
  for (const me of seats) {
    let lost = 0;
    for (let i = 0; i < tables; i++) if (round(5000 + i, me, rest, shared, lives) === 'p0') lost += 1;
    out[me] = lost / tables;
  }
  return out;
}

if (process.argv[1]?.endsWith('bots-tune.ts')) {
  const tables = Number(process.argv.find((a) => /^\d+$/.test(a)) ?? 1000);
  const flag = (name: string, fallback: number): number =>
    Number(process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? fallback);
  const rest = BOT_LEVELS.find((l) => process.argv.includes(`--rest=${l}`)) ?? 'medium';
  const rates = lossRates(tables, flag('shared', 2), flag('lives', 3), ['random', ...BOT_LEVELS], rest);
  console.log(`seat 0 against three ${rest} bots, ${tables} rounds (a fair seat loses ~25%):`);
  for (const [seat, rate] of Object.entries(rates))
    console.log(`  ${seat.padEnd(7)} loses ${(rate * 100).toFixed(1)}%`);
}
