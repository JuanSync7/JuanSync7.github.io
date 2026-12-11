import { useEffect, useState, type RefObject } from 'react';
import { isRows } from './rows';
import {
  RADAR_AHEAD,
  RADAR_BATCH,
  RADAR_FIRST,
  RADAR_FIXTURE_HOSTS,
  RADAR_FIXTURE_PARAM,
  RADAR_INDEX_ATTR,
  RADAR_NEAR,
  type RadarRow,
} from './types';

/** One observer for every figure slot on the page, so a long list costs one observer, not one a card. */
const watched = new Map<Element, (near: boolean) => void>();
let nearObserver: IntersectionObserver | null = null;

function watch(el: Element, fn: (near: boolean) => void): () => void {
  nearObserver ??= new IntersectionObserver(
    (entries) => entries.forEach((entry) => watched.get(entry.target)?.(entry.isIntersecting)),
    { rootMargin: RADAR_NEAR },
  );
  watched.set(el, fn);
  nearObserver.observe(el);
  return () => {
    watched.delete(el);
    nearObserver?.unobserve(el);
    if (watched.size === 0) {
      nearObserver?.disconnect();
      nearObserver = null;
    }
  };
}

/** True while `ref` is within a window and a half of the screen: when a card's figure may exist. */
export function useNear(ref: RefObject<Element>): boolean {
  const [near, setNear] = useState(false);
  useEffect(() => (ref.current ? watch(ref.current, setNear) : undefined), [ref]);
  return near;
}

/** True once piece `id`'s own scene is loaded (figures/radar-scene.ts), so its figure can mount and draw
 *  the baked numbers on its first frame; null asks for nothing. The figure's module is fetched with the
 *  first scene, never with the page. A scene that fails to load leaves the slot empty and says why. */
export function useRadarScene(id: string | null): boolean {
  const [ready, setReady] = useState<string | null>(null);
  useEffect(() => {
    if (id === null) return undefined;
    let live = true;
    import('../../figures/radar-scene')
      .then((figure) => figure.loadRadarScene(id))
      .then((ok) => {
        if (!ok) throw new Error('no scene file has this id');
        if (live) setReady(id);
      })
      .catch((error: unknown) => console.error(`radar scene ${id}:`, error));
    return () => {
      live = false;
    };
  }, [id]);
  return id !== null && ready === id;
}

/** How many days to draw: the first page, then a batch more each time the element at the list's end
 *  comes within a window of the screen, until `total`. `reset` (the filters, as one value) starts over. */
export function useMore(end: RefObject<Element>, total: number, reset: string): number {
  const [state, setState] = useState({ shown: RADAR_FIRST, reset });
  // A change of filters starts from the first page again, in the same render that sees the change.
  const shown = state.reset === reset ? state.shown : RADAR_FIRST;
  if (state.reset !== reset) setState({ shown: RADAR_FIRST, reset });
  useEffect(() => {
    const el = end.current;
    if (!el || shown >= total) return undefined;
    // Made anew after each batch, so an end that is still near the screen asks for the next one.
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setState({ shown: Math.min(total, shown + RADAR_BATCH), reset });
      },
      { rootMargin: RADAR_AHEAD },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [end, shown, total, reset]);
  return Math.min(shown, total);
}

/** True on a window at least as wide as the length the token `name` holds: for the rail, the width from
 *  which it stands beside the list (--pp-radar-wide, the same width radar-rail.css turns at). */
export function useWide(name: string): boolean {
  const [wide, setWide] = useState(true);
  useEffect(() => {
    const width = window.getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    if (!width) return undefined;
    const media = window.matchMedia(`(min-width: ${width})`);
    const read = (): void => setWide(media.matches);
    read();
    media.addEventListener('change', read);
    return () => media.removeEventListener('change', read);
  }, [name]);
  return wide;
}

export interface RadarIndex {
  rows: RadarRow[];
  /** Synthetic days asked for by the test flag: 0 on every real visit. */
  fixture: number;
}

/** Every day of the radar. The page draws `initial` (its first days) itself and carries the whole index
 *  as a JSON script; this reads it once the island wakes. An index that is not a list of rows is left
 *  alone, and the first days stay. */
export function useRadarIndex(initial: RadarRow[]): RadarIndex {
  const [index, setIndex] = useState<RadarIndex>({ rows: initial, fixture: 0 });
  useEffect(() => {
    const text = document.querySelector(`script[${RADAR_INDEX_ATTR}]`)?.textContent;
    if (!text) return;
    let held: unknown;
    try {
      held = JSON.parse(text);
    } catch {
      return;
    }
    if (!isRows(held)) return;
    const rows = held;
    const { hostname, search } = window.location;
    if (!RADAR_FIXTURE_HOSTS.includes(hostname) || !new URLSearchParams(search).has(RADAR_FIXTURE_PARAM)) {
      setIndex({ rows, fixture: 0 });
      return;
    }
    // The test list's code is fetched only here, on this machine with the flag, so no visit carries it.
    let live = true;
    void import('./fixture').then(({ fixtureCount, synthetic }) => {
      const fixture = fixtureCount(search);
      if (live) setIndex({ rows: fixture ? synthetic(rows, fixture) : rows, fixture });
    });
    return () => {
      live = false;
    };
  }, []);
  return index;
}
