import { composed } from '../hiddencompose';
import type { Spec } from '../hidden-parts/index.ts';

/** relock (radar, 8 December 2026): a memory for agents that prints a second edition. Most memory works like an
 *  errata slip, a correction filed beside the wrong rule; relock rewrites the one clause that fired, once
 *  trusted evidence says so, and the old version goes to the archive, never retrieved again. The harness
 *  judges, the model only predicts. The signature is the imposing stone with a page of type, one line
 *  lifted out to be set again; the old edition goes to the crate behind, the verdict is read from the terminal
 *  and every blocked signal is kept on the recorder with its reason.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const spec: Spec = {
  id: '2026-12-08-relock',
  day: '2026-12-08',
  source: 'repo: relock, a memory for agents that rewrites the one procedure clause that fired, from trusted evidence, and archives the old version instead of appending a correction', // prettier-ignore
  concepts: [
    {
      concept: 'second edition',
      why: 'the clause that fired is rewritten in place, not appended as an errata slip',
      parts: ['forme'],
    },
    {
      concept: 'trusted evidence',
      why: 'only a typed error or a vouched-for correction may rewrite memory',
      parts: ['verdict'],
    },
    {
      concept: 'blocked signals',
      why: 'a timeout, a rate limit or a model’s own report never counts, and is kept with the reason',
      parts: ['trail'],
    },
    {
      concept: 'archive',
      why: 'the superseded version stays for audit and rollback but is never retrieved',
      parts: ['archive', 'old'],
    },
  ],
  floor: 2.4,
  parts: [
    {
      id: 'archive',
      part: 'crate',
      at: [0.45, 0.5],
      means: 'the archive of superseded editions, kept but never retrieved',
    },
    { id: 'desk', part: 'table', at: [1.4, 0.5], params: { w: 0.8, d: 0.6 }, role: 'host', means: 'the harness desk that judges' }, // prettier-ignore
    { id: 'verdict', part: 'check-terminal', at: [1.4, 0.5], on: 'desk.top', means: 'the verdict of a typed error or a test: the only evidence that counts' }, // prettier-ignore
    { id: 'trail', part: 'pigeonhole-sorter', at: [2.0, 0.5], means: 'the trail of blocked signals, each with its reason' }, // prettier-ignore
    { id: 'forme', part: 'page-forme', at: [0.95, 1.6], means: 'the page of the procedure: one clause lifted out and set again' }, // prettier-ignore
    { id: 'old', part: 'parcel', at: [0.3, 1.6], carried: true, means: 'the old version of the clause on its way to the archive' }, // prettier-ignore
  ],
  hot: 'forme.clause',
  signature: { part: 'forme', noun: 'clause' },
  motion: {
    cycle: 5,
    says: 'the clause that fired is lifted out of the page and set again in its row, and the old version is carried to the archive', // prettier-ignore
    tracks: [
      { mover: 'forme.clause', channel: 'moveY', keys: [[0, 0], [0.8, 0], [1.8, 0.22], [3, 0.22], [4, 0], [4.6, 0]] }, // prettier-ignore
      {
        mover: 'verdict.output',
        channel: 'reveal',
        keys: [
          [0.4, 0],
          [1.6, 1],
          [4, 1],
          [4.6, 0],
        ],
      },
      {
        mover: 'verdict.verdict',
        channel: 'reveal',
        keys: [
          [1.4, 0],
          [2.0, 1],
          [4, 1],
          [4.6, 0],
        ],
      },
      {
        mover: 'old',
        channel: 'moveZ',
        keys: [
          [0.4, 0],
          [2.4, -0.55],
        ],
        shown: [0, 4.6],
      },
    ],
  },
};

export default composed(spec);
