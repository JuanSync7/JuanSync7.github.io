import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** Enterplace (radar, 2 December 2026): a self-hosted AI gateway, one Rust program between a team's people,
 *  agents and apps and the model providers. Every request is identified by a personal key, checked against a
 *  policy, recorded in a hash chain audit log where each entry carries the fingerprint of the one before,
 *  and only then forwarded with the provider's key; a request that cannot be recorded is refused. The log is
 *  the signature: a row of chained volumes, a new one lowered and linked on. The caller's desk, the policy
 *  cabinet and the provider's rack stand around it.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);

const spec: Spec = {
  id: '2026-12-02-enterplace',
  day: '2026-12-02',
  source: 'repo: Enterplace, a self-hosted AI gateway that identifies each caller by a personal key, checks a policy, records every request in a hash chain audit log and only then forwards it, refusing what it cannot record', // prettier-ignore
  concepts: [
    { concept: 'caller', why: 'each person or agent is identified by a personal key, never a shared provider key', parts: ['caller', 'desk'] }, // prettier-ignore
    { concept: 'policy', why: 'a policy of rules says which models, budgets and guardrails apply', parts: ['policy'] },
    { concept: 'audit chain', why: 'the decision is recorded in a hash chain where each entry holds the one before', parts: ['chain'] }, // prettier-ignore
    { concept: 'forwarded request', why: 'only then is the request forwarded, with the provider’s key swapped in', parts: ['way', 'request', 'provider'] }, // prettier-ignore
  ],
  floor: 2.2,
  parts: [
    { id: 'policy', part: 'policy-cabinet', at: [0.45, 0.45], means: 'the policy file of rules for models, budgets and guardrails' }, // prettier-ignore
    { id: 'provider', part: 'server-rack', at: [1.75, 0.5], means: 'the model provider the request is forwarded to' },
    {
      id: 'desk',
      part: 'table',
      at: [0.7, 1.25],
      params: { w: 0.8, d: 0.6 },
      role: 'host',
      means: 'the developer’s desk',
    },
    { id: 'caller', part: 'laptop', at: [0.7, 1.25], on: 'desk.top', means: 'the coding agent that calls the gateway' }, // prettier-ignore
    { id: 'chain', part: 'chained-log', at: [1.25, 1.9], means: 'the audit log: each entry chained to the one before' }, // prettier-ignore
    { id: 'way', part: 'lane', at: [1.6, 1.2], params: { length: 0.8, width: 0.3 }, means: 'the way on to the provider' }, // prettier-ignore
    {
      id: 'request',
      part: 'parcel',
      at: [1.35, 1.2],
      on: 'way.top',
      carried: true,
      means: 'the request on its way to the provider',
    },
  ],
  hot: 'chain.seal',
  signature: { part: 'chain', noun: 'chain' },
  motion: {
    cycle: CYCLE,
    says: 'the new entry is set down on the log and chained to the one before, and only then does the request go on to the provider', // prettier-ignore
    lead: 'stack',
    tracks: [
      { mover: 'chain.entry', action: 'stack', keys: there([[0, 0], [0.4, -0.08], [2.0, -0.25]]) }, // prettier-ignore
      { mover: 'chain.seal', action: 'stack', keys: there([[0, 0], [0.4, -0.08], [2.0, -0.25]]) }, // prettier-ignore
      { mover: 'chain.links', action: 'connect', keys: there([[1.4, 0], [2.4, 1]]) }, // prettier-ignore
      { mover: 'request', action: 'travel', channel: 'moveX', keys: there([[1.6, 0], [3.0, 0.5]]) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
