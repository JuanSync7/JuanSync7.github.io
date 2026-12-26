import game from "../../config/game.json" with { type: "json" };
import names from "../../config/names.json" with { type: "json" };

/** The one table of limits, shares and bonuses (config/game.json). Code names a key, never a number. */
export const CONFIG = game;
/** The lists that names, files and rooms are drawn from (config/names.json). */
export const NAMES = names;

export type Difficulty = keyof typeof game.difficulty;
export type Length = keyof typeof game.lengths;
export type NameList = keyof typeof names.first;

export const DIFFICULTIES = Object.keys(game.difficulty) as Difficulty[];
export const LENGTHS = Object.keys(game.lengths) as Length[];
export const NAME_LISTS = Object.keys(names.first) as NameList[];
