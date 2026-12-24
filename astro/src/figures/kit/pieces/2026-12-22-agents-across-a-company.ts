import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** Agents across a company (article, 17 November 2026): when a hundred people share agents, what multiplies
 *  should be cheap and short-lived, and what holds quality should stay single. Tools sit at three levels, the
 *  company's toolbox, the agent's list and the playbook; what an agent may do is a permission the system
 *  enforces, and the ledger records each piece of work with its owner. The beats, in the article's order:
 *  1. the one drawer of the company's toolbox on the agent's list slides out with its spanner (hot);
 *  2. the gate lifts for the agent's work: its permissions let it through;
 *  3. the ledger on the owner's desk writes the line: the work, with who answers for it.
 *  The agent's work waits at the gate, still. Then, after a hold: the ledger's page turns (cleared at once),
 *  the gate falls, and the drawer shuts with its spanner.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const CYCLE = 9;
const DRAW = thenBack([[0.3, 0], [0.8, 0.1], [1.4, 0.32]], 6.5, 0.8); // prettier-ignore

const spec: Spec = {
  id: '2026-12-22-agents-across-a-company',
  day: '2026-12-22',
  source: 'article: when a hundred people share agents, each takes only the tools its list allows from the company’s toolbox, passes a gate with its permissions, and the ledger records the work and its owner', // prettier-ignore
  concepts: [
    { concept: 'the company’s toolbox', why: 'everything installed and reachable; an agent’s list is the part of it it may call', parts: ['chest'] }, // prettier-ignore
    { concept: 'permissions', why: 'what an agent may do is enforced by the system, not asked of the model', parts: ['gate', 'lane', 'work'] }, // prettier-ignore
    { concept: 'the owner', why: 'every agent has a person who answers for what it does', parts: ['owner'] },
    { concept: 'the ledger', why: 'a record of every piece of work, where the proof is kept', parts: ['desk', 'ledger'] }, // prettier-ignore
  ],
  floor: 2.0,
  parts: [
    { id: 'chest', part: 'tool-chest', at: [0.35, 0.55], means: 'the company’s toolbox, one drawer the agent may open' }, // prettier-ignore
    { id: 'owner', part: 'office-chair', at: [0.9, 0.4], means: 'the owner’s seat' },
    { id: 'desk', part: 'table', at: [1.55, 0.45], params: { w: 0.7, d: 0.6, h: 0.72 }, role: 'host', means: 'the owner’s desk' }, // prettier-ignore
    { id: 'ledger', part: 'ledger-book', at: [1.55, 0.45], on: 'desk.top', means: 'the ledger of every piece of work' }, // prettier-ignore
    { id: 'lane', part: 'lane', at: [1.25, 1.45], params: { length: 1.3, width: 0.44 }, means: 'the way into real work' }, // prettier-ignore
    { id: 'gate', part: 'barrier-gate', at: [1.15, 1.05], means: 'the gate the permissions open' },
    {
      id: 'work',
      part: 'parcel',
      at: [0.8, 1.45],
      on: 'lane.top',
      carried: true,
      means: 'the agent’s work, waiting at the gate',
    },
  ],
  hot: 'chest.spanner',
  signature: { part: 'chest', noun: 'toolbox' },
  motion: {
    cycle: CYCLE,
    says: 'the one drawer of the company’s toolbox on the agent’s list slides out with its spanner, the gate lifts for its work, and the ledger writes the line with its owner', // prettier-ignore
    lead: 'open',
    tracks: [
      { mover: 'chest.drawer', action: 'slide', keys: DRAW },
      { mover: 'chest.spanner', action: 'slide', keys: DRAW },
      { mover: 'gate.boom', action: 'open', keys: thenBack([[1.2, 0], [2.1, -1.35]], 5.6, 0.8) }, // prettier-ignore
      { mover: 'ledger.entry', action: 'scribble', keys: thenBack([[2.0, 0], [3.0, 1]], 5.1, 0.4) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
