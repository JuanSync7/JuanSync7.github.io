/** Meltdown: the shapes shared by the rules engine, the room and the table. */

import type { PowerCard } from './power-cards';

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
  /** A player's id for a personal pit, `mid-0` to `mid-3` for the shared ones, `heal-0` to `heal-3`
   *  for the teams' health silos. */
  id: string;
  owner: string | null;
  /** Set on a health silo: the team it belongs to. */
  team?: number;
  total: number;
  cards: PlayedCard[];
  /** What power cards have taken off it since it was last cleared (0 or less): the total is the cards'
   *  values and this. */
  shift?: number;
}

export interface PlayerStats {
  /** Exact 21s this player landed on someone else. */
  hits: number;
  busts: number;
  /** Lives lost this round. */
  taken: number;
  /** Meltdowns this player set off on their own turn. */
  started: number;
  /** Meltdowns aimed at this player that they passed on. */
  passed: number;
  /** Times someone else aimed a meltdown at this player. */
  aimed: number;
  /** Lives this player gave with their team's health silo. */
  healed: number;
}

export const NO_STATS: PlayerStats = { hits: 0, busts: 0, taken: 0, started: 0, passed: 0, aimed: 0, healed: 0 };

export interface Player {
  id: string;
  name: string;
  lives: number;
  hand: Card[];
  out: boolean;
  stats: PlayerStats;
  /** Which team they play for, from 0, in a team battle. */
  team?: number;
  /** The power card they hold, at a table that plays with them. */
  power?: PowerCard | null;
}

export type EndMode = 'first-out' | 'last-standing';
export type ShoeMode = 'empty' | 'cut';
/** How well the bots at a table play (bot.ts). */
export type BotLevel = 'easy' | 'medium' | 'hard' | 'impossible';
export const BOT_LEVELS: readonly BotLevel[] = ['easy', 'medium', 'hard', 'impossible'];
/** `one`: a chain reaction costs one life. `each`: it costs a life for every meltdown in it. */
export type ChainCost = 'one' | 'each';

/** How many teams play each other; 0 is everyone for themselves. */
export type TeamCount = 0 | 2 | 3 | 4;

export interface Settings {
  /** A team battle's number of teams, with `maxPlayers` seats shared evenly between them (teams.ts). */
  teams: TeamCount;
  maxPlayers: number;
  lives: number;
  decks: number;
  /** `empty`: reshuffle only when the draw pile runs out. `cut`: reshuffle at a hidden cut card. */
  shoe: ShoeMode;
  /** Cut mode: how many cards are left to draw when the cut card comes up; 0 places it at random
   *  in the last 15 to 30% of the pile. */
  cutAt: number;
  /** How many shared reactors stand in the middle of the plant. */
  shared: number;
  end: EndMode;
  /** An ace may be played as 11 as well as 1. */
  aceHigh: boolean;
  /** Seconds a player has to act before the table acts for them; 0 is no limit. */
  turnSeconds: number;
  /** Seconds a player has to pass a meltdown on before it lands on them; 0 is no limit. */
  reactSeconds: number;
  /** How well the bots play. */
  botLevel: BotLevel;
  /** What a chain reaction costs whoever it lands on: one life, or one for every meltdown in it. */
  chainCost: ChainCost;
  /** Whether the table shows what each player played. Off, the log keeps only meltdowns, blame and
   *  reshuffles, and a player must remember the cards to count them. */
  playByPlay: boolean;
  /** Whether players may ask for a reshuffle before the shoe calls for one. It needs every player's yes. */
  voteShuffle: boolean;
  /** Whether everyone also holds a power card (power-cards.ts). */
  powers: boolean;
}

export const LIMITS = {
  players: [2, 8],
  lives: [1, 10],
  decks: [1, 4],
  /** Shared reactors in the middle of the plant. */
  shared: [1, 4],
  teams: [0, 2, 3, 4],
  /** The fewest and most players on a team. */
  teamSize: [2, 4],
  /** One deck seats six; seven or more need two. */
  seatsPerDeck: 6,
  hand: 4,
  target: 21,
  /** The turn timers a host may pick from, in seconds. */
  timers: [0, 15, 30, 60],
  /** The times to react a host may pick from; 0 waits for the player to pass it on or take it. */
  reactions: [0, 5, 8, 12],
  /** Where a host may put the cut card, in cards left to draw; 0 is at random. */
  cuts: [0, 10, 20, 30],
  /** The fewest and most seconds a custom turn timer, and a custom time to react, may run. */
  timerRange: [5, 300],
  reactRange: [3, 60],
  cutRange: [4, 100],
} as const;

export const DEFAULT_SETTINGS: Settings = {
  teams: 0,
  maxPlayers: 6,
  lives: 5,
  decks: 1,
  shoe: 'empty',
  cutAt: 0,
  shared: 2,
  end: 'first-out',
  aceHigh: true,
  turnSeconds: 0,
  reactSeconds: 8,
  botLevel: 'medium',
  chainCost: 'one',
  playByPlay: true,
  voteShuffle: true,
  powers: false,
};

export type LogKind =
  | 'play'
  | 'twentyone'
  | 'chain'
  | 'bust'
  | 'hit'
  /** A health silo at 21 gave a life. */
  | 'heal'
  /** A power card gave its player a life, was swapped for another, or cost a player their turn. */
  | 'life'
  | 'swap'
  | 'skip'
  | 'out'
  | 'shuffle'
  | 'reset'
  | 'left'
  | 'timeout'
  /** A vote: new rules agreed (they wait for the lap to end), new rules in force, a no. */
  | 'agreed'
  | 'rules'
  | 'refused';

export interface LogEntry {
  n: number;
  kind: LogKind;
  by?: string;
  target?: string;
  pit?: string;
  card?: Card;
  /** The power card played with it, or swapped. */
  power?: PowerCard;
  total?: number;
  /** A blame: how many lives it cost (more than one only for a chain reaction that costs each). */
  lost?: number;
  /** A reshuffle the players voted for. */
  voted?: boolean;
}

export type Phase = 'play' | 'choose' | 'react' | 'over';

/** A meltdown in flight: the pit that reached 21, who it is aimed at, and who aimed it. */
export interface Reaction {
  victim: string;
  by: string;
  pit: string;
}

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
  /** The player choosing who a 21 on a shared pit or a health silo goes to. */
  chooser: string | null;
  react: Reaction | null;
  loser: string | null;
  winner: string | null;
  /** The team left standing when a team battle ends. */
  winTeam?: number | null;
  shuffles: number;
  /** Exact 21s on back-to-back turns: one meltdown tends to set off the next. */
  chain: number;
  /** Discards nobody saw: the hand of a player who left the table, put face down on the pile.
   *  Cleared at a reshuffle. A player counting cards (the impossible bot) knows how many there
   *  are, never which. Absent in a round saved before it was kept. */
  blind?: string[];
  /** Whose turn opened the round (an index into players), and how many times the turn has come back
   *  round to that place: a full turn of the table. Absent in a round saved before they were kept. */
  opener?: number;
  lap?: number;
  /** How many log entries were not moves (votes), so a vote does not restart the clock. */
  asides?: number;
  /** The power cards nobody holds: still to draw, and used. Null or absent when the table plays without. */
  powers?: { deck: PowerCard[]; used: PowerCard[] } | null;
  /** The player whose turn it is has swapped their power card, so it waits for their next turn. */
  swapped?: boolean;
  /** The next player misses their turn. */
  skip?: boolean;
  log: LogEntry[];
  seq: number;
}

/** A whole number in [0, n). The engine never calls Math.random itself. */
export type Rng = (n: number) => number;

export type Outcome = { ok: true } | { ok: false; error: string };
