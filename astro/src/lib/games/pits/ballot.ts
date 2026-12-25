import { aside, reshuffle } from './flow';
import { fitted, playing, type Room } from './room';
import { changed } from './rules-change';
import type { Outcome, Rng, Settings } from './types';

/** Votes at the table. Two things can be asked mid-round: new rules (by the host) and a reshuffle (by
 *  anyone still in). Each needs a yes from every person it concerns; one no ends it. Bots do not
 *  vote, and neither does someone who is away. The game goes on while a vote is open. */

export interface Ballot {
  n: number;
  by: string;
  /** The rules asked for, or null when what is asked for is a reshuffle. */
  next: Settings | null;
  yes: string[];
}

/** A vote as one seat sees it. */
export interface BallotView {
  n: number;
  by: string;
  next: Settings | null;
  yes: number;
  of: number;
  /** This seat has a say and has not had it. */
  open: boolean;
}

const no = (error: string): Outcome => ({ ok: false, error });

/** Whose yes a vote needs: every person here for the rules, every person still in for a reshuffle. */
function voters(room: Room, next: Settings | null): string[] {
  const people = room.seats.filter((s) => s.connected && !s.bot).map((s) => s.id);
  if (next) return people;
  return people.filter((id) => room.game?.players.some((p) => p.id === id && !p.out));
}

function call(room: Room, by: string, next: Settings | null): Outcome {
  if (room.ballot) return no('The table is already voting.');
  room.votes = (room.votes ?? 0) + 1;
  room.ballot = { n: room.votes, by, next, yes: [by] };
  return { ok: true };
}

/** The host asks for new rules. They start once everyone agrees and the turn comes back round. */
export function askRules(room: Room, next: unknown): Outcome {
  if (!playing(room)) return no('No round is being played.');
  const rules = fitted(room, next);
  const now = room.agreed?.settings ?? room.settings;
  if (!changed(now, rules).length) return no('Those are already the rules.');
  return call(room, room.hostId, rules);
}

export function mayShuffle(room: Room, pid: string): boolean {
  const g = room.game;
  if (!g || !playing(room) || room.ballot || !g.settings.voteShuffle || !g.discard.length) return false;
  return room.refused !== (g.lap ?? 0) && voters(room, null).includes(pid);
}

export function askShuffle(room: Room, pid: string): Outcome {
  return mayShuffle(room, pid) ? call(room, pid, null) : no('A reshuffle cannot be asked for right now.');
}

export function answer(room: Room, pid: string, n: number, yes: boolean): Outcome {
  const b = room.ballot;
  if (!b || b.n !== n) return no('That vote is over.');
  if (!voters(room, b.next).includes(pid)) return no('You have no say in this vote.');
  if (yes) {
    if (!b.yes.includes(pid)) b.yes.push(pid);
    return { ok: true };
  }
  room.ballot = null;
  if (room.game) {
    if (!b.next) room.refused = room.game.lap ?? 0;
    aside(room.game, { kind: 'refused', by: pid });
  }
  return { ok: true };
}

/** Whoever asked may take it back, and so may the host. */
export function withdraw(room: Room, pid: string): Outcome {
  if (!room.ballot || (room.ballot.by !== pid && room.hostId !== pid)) return no('There is no vote of yours to take back.');
  room.ballot = null;
  return { ok: true };
}

/** Close the vote if everyone it needs has said yes, and do what was asked. */
export function settleVote(room: Room, rng: Rng): void {
  const b = room.ballot;
  if (!b) return;
  const g = room.game;
  if (!g || !playing(room)) {
    room.ballot = null;
    return;
  }
  const need = voters(room, b.next);
  if (!need.length || !need.every((id) => b.yes.includes(id))) return;
  room.ballot = null;
  if (b.next) {
    room.agreed = { settings: b.next, lap: g.lap ?? 0 };
    aside(g, { kind: 'agreed' });
  } else reshuffle(g, rng, true);
}

export function ballotFor(room: Room, pid: string): BallotView | null {
  const b = room.ballot;
  if (!b) return null;
  const need = voters(room, b.next);
  const yes = need.filter((id) => b.yes.includes(id));
  return { n: b.n, by: b.by, next: b.next, yes: yes.length, of: need.length, open: need.includes(pid) && !yes.includes(pid) };
}
