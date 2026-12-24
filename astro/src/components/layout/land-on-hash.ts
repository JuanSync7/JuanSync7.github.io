/* land-on-hash — a link to a part of a page lands on that part, and stays there while the page settles.

   The browser and Astro's router both scroll to #name once, when the page arrives. After a routed page
   turn, the router scrolls before the new page's scripts run, so anything a script reveals above the
   target (the register's search box, a figure that takes its height late) pushes the target down and the
   reader lands short of it. A direct load can do the same when a figure builds above the target.

   So after every arrival with a #name, the target is put back at the top of the window each time the page
   changes height, for a short while, until the reader scrolls, taps or types. A step back or forward in
   history is left alone: the router restores where the reader was, and that wins over the address.
   `scroll-margin-top` on every [id] (styles/paper.css) keeps the target clear of the top edge.

   Every public page carries PageTurn, so the landing rides on it. That a link has a target at all is the
   build's job: `npm run site:anchors` fails a link to a part of a page that does not exist. */

import { isTransitionBeforePreparationEvent } from 'astro:transitions/client';

/** How long after arrival the target is held while the page settles. */
const HOLD_MS = 2500;

const READER = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;

const arrival = performance.getEntriesByType('navigation')[0];
let traverse = arrival instanceof PerformanceNavigationTiming && arrival.type === 'back_forward';
let release: (() => void) | undefined;

function targetOf(hash: string): HTMLElement | null {
  if (hash.length < 2) return null;
  let name = hash.slice(1);
  try {
    name = decodeURIComponent(name);
  } catch {
    // keep the raw name: an id may hold a bare %
  }
  if (name === 'top') return null;
  return document.getElementById(name);
}

function hold(target: HTMLElement): void {
  release?.();
  const align = (): void => {
    if (target.isConnected && !target.hidden) target.scrollIntoView({ block: 'start', behavior: 'instant' });
  };
  const watch = new ResizeObserver(align);
  const timer = window.setTimeout(() => release?.(), HOLD_MS);
  const stop = (): void => release?.();
  release = () => {
    watch.disconnect();
    window.clearTimeout(timer);
    for (const kind of READER) window.removeEventListener(kind, stop, { capture: true });
    release = undefined;
  };
  for (const kind of READER) window.addEventListener(kind, stop, { capture: true, passive: true });
  watch.observe(document.documentElement);
  requestAnimationFrame(() => requestAnimationFrame(align));
}

document.addEventListener('astro:before-preparation', (e) => {
  release?.();
  traverse = isTransitionBeforePreparationEvent(e) && e.navigationType === 'traverse';
});

document.addEventListener('astro:page-load', () => {
  const target = traverse ? null : targetOf(location.hash);
  traverse = false;
  if (target) hold(target);
});
