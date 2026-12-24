import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** How I draw the figures on this site (post, 17 October 2026): every drawing is a small file run by one clock and
 *  checked by an audit that photographs it six ways and measures the pictures. Some files are templates: a seed
 *  number, seeded noise and a grammar, a different picture for every number. The audit is a camera on a copy
 *  stand; the seed board's clock is the shared clock every figure runs by, its second hand always turning.
 *
 *  Beats, in the post's order:
 *  1. the drawing is squared up under the camera (the one working part);
 *  2. the lamps fire and light the drawing while it is photographed;
 *  3. a broken fixture is opened, to prove the check still catches what it was built to catch.
 *  The kit underneath stays still: it is small, not busy.
 *  Then, as in the world: the lamps go dark at once, the photographed drawing is slid aside for the next, and
 *  the fixture's lid is shut once it has been looked at.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** Three beats over 8 s under one steady clock; all at rest from 5.4 s until the loop joins. */
const CYCLE = 8;

const spec: Spec = {
  id: '2026-12-22-how-i-draw-figures',
  day: '2026-12-22',
  source: 'post: every figure is a small file drawn from a seed and checked by an audit that photographs it like a camera on a copy stand, with broken fixtures it must catch', // prettier-ignore
  concepts: [
    { concept: 'the audit photographs', why: 'it opens every figure in a headless browser and photographs it six ways, then measures the pictures', parts: ['desk', 'camera'] }, // prettier-ignore
    { concept: 'a seed', why: 'a template turns a seed number into every choice; a different number, a different picture', parts: ['seed'] }, // prettier-ignore
    { concept: 'fixtures that break', why: 'each check has a deliberately broken figure it must catch, or the audit is what is broken', parts: ['cart', 'fixture'] }, // prettier-ignore
    { concept: 'a small kit', why: 'the kit underneath is small on purpose: a camera, a few meshes, a brush, a dither, noise and easing', parts: ['kit'] }, // prettier-ignore
  ],
  floor: 2.4,
  parts: [
    { id: 'seed', part: 'flap-board', at: [0.3, 0.7], means: 'the seed, flipping to the next number' },
    { id: 'kit', part: 'tool-chest', at: [0.35, 1.85], means: 'the small kit every figure is drawn with' },
    { id: 'desk', part: 'table', at: [1.5, 0.6], params: { w: 0.8, d: 0.75 }, means: 'the audit’s desk' },
    { id: 'camera', part: 'copy-stand', at: [1.5, 0.6], on: 'desk.top', means: 'the audit, a camera photographing each drawing the same way' }, // prettier-ignore
    { id: 'cart', part: 'trolley', at: [1.8, 1.8], means: 'the cart the fixture stands on' },
    { id: 'fixture', part: 'nail-fixture', at: [1.8, 1.8], on: 'cart.top', means: 'the broken fixture the check must catch' }, // prettier-ignore
  ],
  hot: 'camera.sheet',
  signature: { part: 'camera', noun: 'camera' },
  motion: {
    cycle: CYCLE,
    says: 'under the one clock, the drawing is squared up under the camera, the flash fires and photographs it, and the broken fixture is opened to prove the check catches it', // prettier-ignore
    lead: 'blink',
    tracks: [
      { mover: 'seed.hand', action: 'spin', ease: 'steady', keys: [[0, 0], [CYCLE, 2 * Math.PI]] }, // prettier-ignore
      { mover: 'camera.sheet', action: 'slide', keys: thenBack([[0.3, 0.1], [1.5, 0]], 3.4, 0.8) }, // prettier-ignore
      { mover: 'camera.flash', action: 'blink', keys: thenBack([[1.5, 0], [1.8, 1]], 3.0, 0.2) }, // prettier-ignore
      { mover: 'fixture.lid', action: 'open', keys: thenBack([[1.9, 0], [2.7, 1.2]], 4.6, 0.8) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
