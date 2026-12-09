// The tournament that tunes Meltdown's bot levels: one seat plays at a level (or at random), the
// other three are medium bots, and every table is dealt from the same seeds for every level. It
// prints how often that seat lost: a fair seat at a table of four loses about 25% of rounds.
// Change a knob in LEVELS (src/lib/games/pits/bot.ts), run this, and read the table.
// Usage: npx tsx scripts/games/bots-tune.ts [tables=1000] [--shared=2] [--lives=3]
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

/** How often seat 0 loses at each level, over `tables` rounds against medium bots. */
export function lossRates(tables: number, shared = 2, lives = 3): Record<Seat, number> {
  const out = {} as Record<Seat, number>;
  for (const me of ['random', ...BOT_LEVELS] as const) {
    let lost = 0;
    for (let i = 0; i < tables; i++) if (round(5000 + i, me, 'medium', shared, lives) === 'p0') lost += 1;
    out[me] = lost / tables;
  }
  return out;
}

if (process.argv[1]?.endsWith('bots-tune.ts')) {
  const tables = Number(process.argv.find((a) => /^\d+$/.test(a)) ?? 1000);
  const flag = (name: string, fallback: number): number =>
    Number(process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? fallback);
  const rates = lossRates(tables, flag('shared', 2), flag('lives', 3));
  console.log(`seat 0 against three medium bots, ${tables} rounds (a fair seat loses ~25%):`);
  for (const [seat, rate] of Object.entries(rates))
    console.log(`  ${seat.padEnd(7)} loses ${(rate * 100).toFixed(1)}%`);
}
