/** Meltdown: the shapes shared by the rules engine, the room and the table. */

export type Suit = 'S' | 'H' | 'D' | 'C';
export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

export const SUITS: readonly Suit[] = ['S', 'H', 'D', 'C'];
export const RANKS: readonly Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

export interface Card {
  /** Unique in the shoe: deck number, rank and suit, such as `0-QH`. */
  id: string;
  suit: Suit;
  rank: Rank;
}

export interface PlayedCard extends Card {
  /** What it counted for when played (an ace is 1 or 11). */
  value: number;
  by: string;
}

export interface Pit {
  /** A player's id for a personal pit, `mid-0` or `mid-1` for the shared ones. */
  id: string;
  owner: string | null;
  total: number;
  cards: PlayedCard[];
}

export interface PlayerStats {
  /** Exact 21s this player landed on someone else. */
  hits: number;
  busts: number;
  /** Lives lost this round. */
  taken: number;
}

export interface Player {
  id: string;
  name: string;
  lives: number;
  hand: Card[];
  out: boolean;
  stats: PlayerStats;
}

export type EndMode = 'first-out' | 'last-standing';
export type ShoeMode = 'empty' | 'cut';

export interface Settings {
  maxPlayers: number;
  lives: number;
  decks: number;
  /** `empty`: reshuffle only when the draw pile runs out. `cut`: reshuffle at a hidden cut card. */
  shoe: ShoeMode;
  end: EndMode;
  /** An ace may be played as 11 as well as 1. */
  aceHigh: boolean;
}

export const LIMITS = {
  players: [2, 8],
  lives: [1, 10],
  decks: [1, 4],
  /** One deck seats six; seven or more need two. */
  seatsPerDeck: 6,
  hand: 4,
  target: 21,
} as const;

export const DEFAULT_SETTINGS: Settings = {
  maxPlayers: 6,
  lives: 5,
  decks: 1,
  shoe: 'empty',
  end: 'first-out',
  aceHigh: true,
};

export type LogKind = 'play' | 'twentyone' | 'chain' | 'bust' | 'hit' | 'out' | 'shuffle' | 'reset' | 'left';

export interface LogEntry {
  n: number;
  kind: LogKind;
  by?: string;
  target?: string;
  pit?: string;
  card?: Card;
  total?: number;
}

export type Phase = 'play' | 'choose' | 'over';

export interface GameState {
  settings: Settings;
  players: Player[];
  pits: Pit[];
  deck: Card[];
  discard: Card[];
  /** Cut mode: reshuffle once the draw pile is down to this many cards. */
  cut: number | null;
  /** Index into players of whose turn it is. */
  turn: number;
  phase: Phase;
  /** The player choosing who pays for a 21 on a shared pit. */
  chooser: string | null;
  loser: string | null;
  winner: string | null;
  shuffles: number;
  /** Exact 21s on back-to-back turns: one meltdown tends to set off the next. */
  chain: number;
  log: LogEntry[];
  seq: number;
}

/** A whole number in [0, n). The engine never calls Math.random itself. */
export type Rng = (n: number) => number;

export type Outcome = { ok: true } | { ok: false; error: string };
