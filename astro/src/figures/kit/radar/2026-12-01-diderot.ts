import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** Diderot (radar, 1 December 2026): a self-hosted memory for a whole team, from the team behind Bluesky.
 *  Connectors write what they read (chat, tickets, pages, coding-agent sessions) into one typed log, each
 *  event with a scope that says who may read it; chunks are embedded and an agent answers with citations,
 *  under a permission filter that is always applied. The memory is a card catalogue: a drawer comes out and
 *  the card it cites is there; events arrive from their sources, scoped, into the store.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);

const spec: Spec = {
  id: '2026-12-01-diderot',
  day: '2026-12-01',
  source: 'repo: Diderot, a self-hosted team memory that turns chat, tickets, docs and coding-agent sessions into one permission-aware store and answers with citations', // prettier-ignore
  concepts: [
    { concept: 'event sources', why: 'connectors write what they read from chat, tickets and sessions as events', parts: ['sources', 'event'] }, // prettier-ignore
    { concept: 'permission scope', why: 'every event carries a scope that says who may read it', parts: ['scope'] },
    { concept: 'event store', why: 'one typed log holds every event', parts: ['store'] },
    { concept: 'cited retrieval', why: 'the memory answers with citations to what it found', parts: ['memory'] },
    { concept: 'a question', why: 'a person asks and gets one answer with its sources', parts: ['laptop', 'answer'] },
  ],
  floor: 2.2,
  parts: [
    { id: 'sources', part: 'pigeonhole-sorter', at: [0.2, 0.45], means: 'the sources the events come in from, sorted by channel' }, // prettier-ignore
    { id: 'scope', part: 'locked-cabinet', at: [0.72, 0.85], means: 'the scope that says who may read an event' },
    { id: 'memory', part: 'card-catalogue', at: [1.6, 0.55], means: 'the team memory: a drawer is drawn out and the cited card is in it' }, // prettier-ignore
    { id: 'event', part: 'puck', at: [0.8, 1.45], means: 'an event on its way from a source into the store' }, // prettier-ignore
    { id: 'store', part: 'drawer-store', at: [0.45, 1.85], means: 'the one log every event is written to' },
    { id: 'desk', part: 'table', at: [1.4, 1.65], params: { w: 0.85, d: 0.6 }, role: 'host', means: 'where the question is asked' }, // prettier-ignore
    { id: 'laptop', part: 'laptop', at: [1.15, 1.65], on: 'desk.top', means: 'the person asking' },
    { id: 'answer', part: 'monitor', at: [1.55, 1.65], on: 'desk.top', means: 'the answer, with its citations' },
  ],
  hot: 'memory.card',
  signature: { part: 'memory', noun: 'memory' },
  motion: {
    cycle: CYCLE,
    says: 'an event’s slip comes out of its source’s slot on its way to the store, and the memory’s drawer is drawn out and the card the answer cites rises from it', // prettier-ignore
    lead: 'type',
    tracks: [
      { mover: 'memory.drawer', action: 'slide', keys: there([[0, 0], [0.5, 0.22], [2.2, 0.3]]) }, // prettier-ignore
      { mover: 'memory.card', action: 'slide', keys: there([[0, 0], [0.5, 0.22], [2.2, 0.3]]) }, // prettier-ignore
      { mover: 'memory.card', action: 'lift', keys: there([[0.5, 0], [0.8, 0.06], [2.4, 0.14]]) }, // prettier-ignore
      { mover: 'sources.slip', action: 'slide', keys: there([[0.4, 0], [2.0, 0.3]]) }, // prettier-ignore
      { mover: 'answer.screen', action: 'type', keys: there([[1.4, 0], [2.4, 1]]) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
