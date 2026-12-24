import { useSyncExternalStore } from 'react';

/** The radar page's settings: the rail open or minimised, motion on or off, the simple view. Each is
 *  kept in this browser (localStorage) and mirrored as a data attribute on <html>, which the page's CSS
 *  reads (radar.css, radar-rail.css), so the layout is right before the island wakes: the page's inline
 *  script (pages/radar/index.astro) sets the same attributes from the same keys before first paint.
 *  One store for the page, so the hero's figure and the timeline's figures hear the same switch.
 *  The reader's system setting for reduced motion always wins over the motion switch. */

export interface RadarPrefs {
  /** The rail on a wide window; a narrow window opens it from a closed bar every visit. */
  rail: 'open' | 'min';
  motion: boolean;
  simple: boolean;
  /** The system asks for reduced motion. */
  reduced: boolean;
}

/** The keys, and the one value of each that is not the default (so an absent key is the default). */
export const RADAR_KEYS = { rail: ['radar-rail', 'min'], motion: ['radar-motion', 'off'], simple: ['radar-simple', 'on'] } as const;
const ATTRS = { rail: 'data-radar-rail', motion: 'data-radar-motion', simple: 'data-radar-simple' } as const;
const REDUCED = '(prefers-reduced-motion: reduce)';
const DEFAULTS: RadarPrefs = { rail: 'open', motion: true, simple: false, reduced: false };

let state = DEFAULTS;
let loaded = false;
const listeners = new Set<() => void>();

function stored(key: keyof typeof RADAR_KEYS): boolean {
  try {
    return window.localStorage.getItem(RADAR_KEYS[key][0]) === RADAR_KEYS[key][1];
  } catch {
    return false;
  }
}

function store(key: keyof typeof RADAR_KEYS, set: boolean): void {
  try {
    if (set) window.localStorage.setItem(RADAR_KEYS[key][0], RADAR_KEYS[key][1]);
    else window.localStorage.removeItem(RADAR_KEYS[key][0]);
  } catch {
    // Private mode or a full store: the setting holds for this visit only.
  }
}

/** Writes the settings where the CSS reads them: an attribute is there only while its setting is not the default. */
function mirror(): void {
  const root = document.documentElement;
  const put = (name: string, value: string | null): void => (value === null ? root.removeAttribute(name) : root.setAttribute(name, value));
  put(ATTRS.rail, state.rail === 'min' ? 'min' : null);
  put(ATTRS.motion, !state.motion || state.reduced ? 'off' : null);
  put(ATTRS.simple, state.simple ? 'on' : null);
}

function load(): void {
  if (loaded) return;
  loaded = true;
  state = {
    rail: stored('rail') ? 'min' : 'open',
    motion: !stored('motion'),
    simple: stored('simple'),
    reduced: window.matchMedia(REDUCED).matches,
  };
}

function change(next: RadarPrefs): void {
  state = next;
  mirror();
  listeners.forEach((fn) => fn());
}

function subscribe(fn: () => void): () => void {
  load();
  // The router strips <html>'s attributes on every page swap, so each arrival writes them again.
  mirror();
  const media = window.matchMedia(REDUCED);
  const onMedia = (): void => {
    if (media.matches !== state.reduced) change({ ...state, reduced: media.matches });
  };
  media.addEventListener('change', onMedia);
  listeners.add(fn);
  return () => {
    media.removeEventListener('change', onMedia);
    listeners.delete(fn);
  };
}

const snapshot = (): RadarPrefs => {
  load();
  return state;
};
const serverSnapshot = (): RadarPrefs => DEFAULTS;

export function setRadarRail(rail: RadarPrefs['rail']): void {
  store('rail', rail === 'min');
  change({ ...state, rail });
}

export function setRadarMotion(motion: boolean): void {
  store('motion', !motion);
  change({ ...state, motion });
}

export function setRadarSimple(simple: boolean): void {
  store('simple', simple);
  change({ ...state, simple });
}

/** The settings, live. Before the island wakes (and at the build) these are the defaults. */
export function useRadarPrefs(): RadarPrefs {
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}

/** True when figures hold still: the switch is off, or the system asks for reduced motion. */
export const radarStill = (prefs: RadarPrefs): boolean => !prefs.motion || prefs.reduced;
