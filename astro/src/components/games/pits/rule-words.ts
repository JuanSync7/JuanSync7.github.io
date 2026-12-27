import { changed } from '../../../lib/games/pits/rules-change';
import type { Settings } from '../../../lib/games/pits/types';

const clock = (s: number): string => (s ? `${s}s` : 'off');
const onOff = (on: boolean): string => (on ? 'on' : 'off');

/** Each house rule in a few words: its name, and what a value of it is called. */
const WORDS: { [K in keyof Settings]: { name: string; say: (v: Settings[K]) => string } } = {
  teams: { name: 'Teams', say: (v) => (v ? String(v) : 'none') },
  maxPlayers: { name: 'Players', say: String },
  lives: { name: 'Lives', say: String },
  decks: { name: 'Decks', say: String },
  shared: { name: 'Shared reactors', say: String },
  shoe: { name: 'Reshuffle', say: (v) => (v === 'cut' ? 'at a cut card' : 'when the deck runs out') },
  cutAt: { name: 'Cut card', say: (v) => (v ? `${v} left` : 'random') },
  aceHigh: { name: 'Aces', say: (v) => (v ? '1 or 11' : '1 only') },
  powers: { name: 'Power cards', say: onOff },
  end: { name: 'Round ends', say: (v) => (v === 'first-out' ? 'first player out' : 'last one standing') },
  botLevel: { name: 'Bots', say: String },
  chainCost: { name: 'Chain reaction', say: (v) => (v === 'one' ? 'one life' : 'a life per meltdown') },
  playByPlay: { name: 'Play-by-play', say: (v) => (v ? 'shown' : 'hidden') },
  voteShuffle: { name: 'Vote to reshuffle', say: onOff },
  turnSeconds: { name: 'Turn timer', say: clock },
  reactSeconds: { name: 'Time to react', say: clock },
};

const line = <K extends keyof Settings>(key: K, from: Settings, to: Settings): string =>
  `${WORDS[key].name}: ${WORDS[key].say(from[key])} → ${WORDS[key].say(to[key])}`;

/** What new rules would change, a line for each. */
export const ruleChanges = (from: Settings, to: Settings): string[] => changed(from, to).map((k) => line(k, from, to));
