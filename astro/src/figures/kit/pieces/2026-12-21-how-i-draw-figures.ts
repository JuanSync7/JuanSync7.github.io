import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** How I draw the figures on this site (post, 17 October 2026): every drawing is a small file run by one clock and
 *  checked by an audit that photographs it six ways and measures the pictures. Some files are templates: a seed
 *  number, seeded noise and a grammar, a different picture for every number. The audit is a camera on a copy
 *  stand: the flash fires and the drawing under the lens (the one working part) is squared up for its picture;
 *  the board flips to the next seed, a broken fixture is opened to prove the check still catches it, and the kit
 *  underneath stays small.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);

const spec: Spec = {
  id: '2026-12-21-how-i-draw-figures',
  day: '2026-12-21',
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
    says: 'the flash fires as the drawing under the camera is squared up and photographed, the board flips to the next seed, and the broken fixture is opened to prove the check catches it', // prettier-ignore
    lead: 'blink',
    tracks: [
      {
        mover: 'camera.flash',
        action: 'blink',
        keys: there([
          [0.3, 0],
          [0.7, 1],
        ]),
      },
      {
        mover: 'camera.sheet',
        action: 'slide',
        keys: there([
          [0.2, 0.1],
          [0.8, 0.07],
          [2.3, 0],
        ]),
      },
      {
        mover: 'camera.camera',
        action: 'lift',
        keys: there([
          [0.6, 0],
          [2.4, 0.14],
        ]),
      },
      {
        mover: 'seed.flap',
        action: 'open',
        keys: there([
          [0.6, 0],
          [2.0, -3],
        ]),
      },
      { mover: 'seed.hand', action: 'spin', ease: 'steady', keys: [[0, 0], [CYCLE, 2 * Math.PI]] }, // prettier-ignore
      {
        mover: 'fixture.lid',
        action: 'open',
        keys: there([
          [0.8, 0],
          [2.5, 1.2],
        ]),
      },
    ],
  },
};

export default composed(spec);
