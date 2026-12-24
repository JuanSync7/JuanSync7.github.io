import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** DejaRAG (radar, 22 December 2026): a runtime that treats a revised question like a build. An index of
 *  cached retrieval results is kept, and when the question changes only what changed is searched again. The
 *  revised question waits on its pallet, and the locked cabinet is a source whose access was withdrawn.
 *
 *  The beats: the barrier rechecks access first and lifts (a reuse fails closed without it); then the drawer
 *  of the index slides out; then the cached card rises out of it to be reused (the orange card, the one
 *  working part). On the way back the card is set down, the drawer is shut, and the barrier falls.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const CYCLE = 9;
const DRAWER = thenBack([[0.2, 0], [0.7, 0.2], [2.6, 0.3]], 5.4, 1.0); // prettier-ignore

const spec: Spec = {
  id: '2026-12-22-dejarag',
  day: '2026-12-22',
  source: 'repo: DejaRAG, an incremental retrieval runtime that keeps the results of earlier searches, rechecks access and document versions before reusing one, and searches again only for the steps that changed', // prettier-ignore
  concepts: [
    { concept: 'cached retrieval', why: 'earlier search results are kept in an index and reused when a question is revised', parts: ['cache'] }, // prettier-ignore
    { concept: 'permission check', why: 'a reuse is checked against current access first and fails closed', parts: ['gate'] }, // prettier-ignore
    { concept: 'revised question', why: 'the user revises the question and only the steps that changed are searched again', parts: ['question'] }, // prettier-ignore
    { concept: 'revoked source', why: 'access to one document is withdrawn and only the searches that could have returned it run again', parts: ['revoked'] }, // prettier-ignore
  ],
  floor: 2,
  parts: [
    { id: 'cache', part: 'card-catalogue', at: [0.5, 0.5], means: 'the index of cached retrieval results, one drawer drawn out to reuse a card' }, // prettier-ignore
    { id: 'gate', part: 'barrier-gate', at: [1.68, 0.4], means: 'the access check a reuse must pass before the cached result is served' }, // prettier-ignore
    { id: 'pallet', part: 'pallet', at: [0.7, 1.52], role: 'host', means: 'the pallet the revised question arrives on' }, // prettier-ignore
    { id: 'revoked', part: 'locked-cabinet', at: [1.55, 1.58], means: 'a source whose access was withdrawn, kept shut' }, // prettier-ignore
    { id: 'question', part: 'parcel', at: [0.7, 1.52], on: 'pallet.top', means: 'the revised question that arrives' }, // prettier-ignore
  ],
  hot: 'cache.card',
  signature: { part: 'cache', noun: 'retrieval' },
  motion: {
    cycle: CYCLE,
    says: 'the barrier lifts as access is rechecked, then the drawer slides out and the cached card rises to be reused', // prettier-ignore
    lead: 'slide',
    tracks: [
      { mover: 'gate.boom', action: 'open', keys: thenBack([[0, 0], [0.45, -1.2]], 6.8, 1.0) }, // prettier-ignore
      { mover: 'cache.drawer', action: 'slide', keys: DRAWER },
      { mover: 'cache.card', action: 'slide', keys: DRAWER },
      { mover: 'cache.card', action: 'lift', keys: thenBack([[0.5, 0], [0.8, 0.07], [2.6, 0.14]], 4.4, 0.8) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
