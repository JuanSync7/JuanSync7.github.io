import { CONFIG, DIFFICULTIES, LENGTHS, NAME_LISTS } from "./config.ts";
import { PATTERNS, type Pattern, type Settings } from "./types.ts";

export function defaultSettings(): Settings {
  const d = CONFIG.defaults;
  return {
    length: String(d.length) as Settings["length"],
    difficulty: d.difficulty as Settings["difficulty"],
    place: d.place as Settings["place"],
    patterns: [...PATTERNS],
    selfish: d.selfish,
    icebreaker: d.icebreaker,
    first_day: d.first_day,
    topics: [...CONFIG.default_topics],
    names: d.names as Settings["names"],
  };
}

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

function oneOf<T extends string>(x: unknown, allowed: readonly T[]): T | null {
  return typeof x === "string" && (allowed as readonly string[]).includes(x) ? (x as T) : null;
}

/**
 * Holds settings received from a browser to the limits table. A key that is absent keeps the current
 * value. A key that is present and outside its limits refuses the whole change, naming the key.
 */
export function parseSettings(raw: unknown, current: Settings): { ok: true; settings: Settings } | { ok: false; key: string } {
  if (!isRecord(raw)) return { ok: false, key: "settings" };
  const next: Settings = { ...current, patterns: [...current.patterns], topics: [...current.topics] };
  if ("length" in raw) {
    const v = oneOf(String(raw.length), LENGTHS);
    if (v === null) return { ok: false, key: "length" };
    next.length = v;
  }
  if ("difficulty" in raw) {
    const v = oneOf(raw.difficulty, DIFFICULTIES);
    if (v === null) return { ok: false, key: "difficulty" };
    next.difficulty = v;
  }
  if ("place" in raw) {
    const v = oneOf(raw.place, ["room", "online"] as const);
    if (v === null) return { ok: false, key: "place" };
    next.place = v;
  }
  if ("names" in raw) {
    const v = oneOf(raw.names, NAME_LISTS);
    if (v === null) return { ok: false, key: "names" };
    next.names = v;
  }
  for (const key of ["selfish", "icebreaker", "first_day"] as const) {
    if (key in raw) {
      const v = raw[key];
      if (typeof v !== "boolean") return { ok: false, key };
      next[key] = v;
    }
  }
  if ("patterns" in raw) {
    const v = raw.patterns;
    if (!Array.isArray(v)) return { ok: false, key: "patterns" };
    const kept: Pattern[] = [];
    for (const p of v) {
      const one = oneOf(p, PATTERNS);
      if (one === null) return { ok: false, key: "patterns" };
      if (!kept.includes(one)) kept.push(one);
    }
    if (kept.length < 2) return { ok: false, key: "patterns" };
    next.patterns = kept;
  }
  if ("topics" in raw) {
    const v = raw.topics;
    const lim = CONFIG.icebreaker;
    if (!Array.isArray(v) || v.length === 0 || v.length > lim.max_topics) return { ok: false, key: "topics" };
    const kept: string[] = [];
    for (const t of v) {
      if (typeof t !== "string") return { ok: false, key: "topics" };
      const s = t.trim();
      if (s.length === 0 || s.length > lim.topic_length) return { ok: false, key: "topics" };
      kept.push(s);
    }
    next.topics = kept;
  }
  return { ok: true, settings: next };
}
