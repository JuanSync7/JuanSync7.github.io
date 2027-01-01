import { beat } from './flow';
import { ballotFor, mayShuffle } from './ballot';
import type { RoomView, SeatView, Tally } from './protocol';
import type { Room, Seat } from './room';
import { sameTeam } from './teams';
import { NO_STATS, type LogEntry } from './types';

/** A seat's meltdowns so far, with a round that is not scored yet added on. */
export function tallyOf(seat: Seat | undefined, now: Tally = NO_STATS): Tally {
  const was = seat?.tally ?? NO_STATS;
  return { started: was.started + now.started, passed: was.passed + now.passed, aimed: was.aimed + now.aimed };
}

/** The history with the play-by-play off: who played on which core or swapped a power card, not the cards
 *  or the total, so nobody (or their browser) can read them back out of the log. The latest play keeps
 *  its power card, which everyone sees played. */
const quiet = (e: LogEntry, i: number, all: readonly LogEntry[]): LogEntry =>
  e.kind === 'play'
    ? { n: e.n, kind: e.kind, by: e.by, pit: e.pit, ...(e.power && !all.slice(i + 1).some((x) => x.kind === 'play') ? { power: e.power } : {}) } : e.kind === 'swap' ? { n: e.n, kind: e.kind, by: e.by } : e;

/** The room as one seat may see it. */
export function viewFor(room: Room, pid: string): RoomView {
  const g = room.game;
  const seatOf = (id: string): Seat | undefined => room.seats.find((s) => s.id === id);
  const me = g?.players.find((p) => p.id === pid);
  // Players come first, in turn order (one who left mid-round keeps a place until it ends), then
  // whoever sat down since and is waiting for the next deal.
  const seats: SeatView[] = (g?.players ?? []).map((p) => {
    const seat = seatOf(p.id);
    return {
      id: p.id,
      name: seat?.name ?? p.name,
      connected: seat?.connected ?? false,
      host: p.id === room.hostId,
      bot: seat?.bot === true,
      lost: seat?.lost ?? 0,
      won: seat?.won ?? 0,
      playing: true,
      lives: p.lives,
      out: p.out,
      handCount: p.hand.length,
      team: p.team ?? null,
      // Teammates play with their cards open to each other, and to nobody else.
      hand: me && sameTeam(p, me) ? p.hand : null,
      power: me && sameTeam(p, me) ? (p.power ?? null) : null,
      stats: p.stats,
      tally: tallyOf(seat, room.scored === room.round ? undefined : p.stats),
    };
  });
  for (const seat of room.seats) {
    if (seats.some((s) => s.id === seat.id)) continue;
    seats.push({ id: seat.id, name: seat.name, connected: seat.connected, host: seat.id === room.hostId, bot: seat.bot === true, lost: seat.lost, won: seat.won, playing: false, lives: 0, out: false, handCount: 0, team: room.settings.teams ? (seat.team ?? null) : null, hand: null, power: null, stats: { ...NO_STATS }, tally: tallyOf(seat) });
  }
  return {
    code: room.code,
    you: pid,
    settings: g?.settings ?? room.settings,
    next: room.agreed?.settings ?? null,
    ballot: ballotFor(room, pid),
    mayShuffle: mayShuffle(room, pid),
    seats,
    round: room.round,
    table: g && {
      // Off, each core shows its total and only the card on top, as a real table would.
      pits: g.settings.playByPlay ? g.pits : g.pits.map((p) => ({ ...p, cards: p.cards.slice(-1) })),
      hand: me?.hand ?? [],
      power: me?.power ?? null,
      swapped: g.swapped === true && g.players[g.turn]?.id === pid,
      powerCount: g.powers?.deck.length ?? null,
      deckCount: g.deck.length,
      discardCount: g.discard.length,
      shoeSize: g.settings.decks * 52,
      shuffles: g.shuffles,
      chain: g.chain,
      timeLeft: room.deadline === null || g.phase === 'over' ? null : Math.max(0, room.deadline - Date.now()),
      moment: `${room.round}:${beat(g)}:${g.phase}`,
      turn: g.phase === 'over' ? null : (g.players[g.turn]?.id ?? null),
      phase: g.phase,
      chooser: g.chooser,
      react: g.react,
      loser: g.loser,
      winner: g.winner,
      winTeam: g.winTeam ?? null,
      log: g.settings.playByPlay ? g.log : g.log.map(quiet),
    },
  };
}
