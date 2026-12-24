import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** makegood (radar, 23 December 2026): a server between an AI agent and the systems it changes. Each call is
 *  written in a ledger before it leaves, and a lost reply ends in a lookup or a person, never a blind retry.
 *  Here it is a hand-worked telephone exchange: the line is written down, the orange cord places the call and
 *  the drop shutters fall to ask for an answer, with the operator's chair waiting beside it.
 *
 *  The beats, in the server's order: the line is written in the ledger first; then the cord is plugged up to
 *  the jack and the call leaves (the orange cord, the one working part); then no reply comes and the drop
 *  shutters fall open to ask. On the way back the shutters are pushed shut, the cord is pulled and the ledger's
 *  page is turned.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const CYCLE = 9;

const spec: Spec = {
  id: '2026-12-23-makegood',
  day: '2026-12-23',
  source: 'repo: makegood, a server between an AI agent and the systems it changes, which writes every call in a ledger before making it and settles a lost reply by looking it up or asking a person', // prettier-ignore
  concepts: [
    { concept: 'outgoing call', why: 'the server stands between the agent and the systems it changes and places every call', parts: ['exchange'] }, // prettier-ignore
    { concept: 'written first', why: 'each attempt is saved to disk before the call leaves', parts: ['record'] }, // prettier-ignore
    { concept: 'ask a person', why: 'a lost reply that cannot be looked up waits for a person to decide', parts: ['operator'] }, // prettier-ignore
  ],
  floor: 2,
  parts: [
    { id: 'exchange', part: 'cord-switchboard', at: [0.75, 0.4], means: 'the server every call goes through, its cord plugged from the shelf to the jack it calls' }, // prettier-ignore
    { id: 'desk', part: 'table', at: [0.4, 1.55], role: 'host', means: 'the desk the record is kept on' }, // prettier-ignore
    { id: 'record', part: 'ledger-book', at: [0.4, 1.55], on: 'desk.top', means: 'the line written before the call leaves' }, // prettier-ignore
    { id: 'operator', part: 'office-chair', at: [1.65, 1.2], yaw: 270, means: 'the seat of the person who decides when nothing else can' }, // prettier-ignore
  ],
  hot: 'exchange.cord',
  signature: { part: 'exchange', noun: 'call' },
  motion: {
    cycle: CYCLE,
    says: 'the line is written in the ledger, then the cord is plugged up to the jack to place the call, then the drop shutters fall open to ask for an answer', // prettier-ignore
    lead: 'connect',
    tracks: [
      { mover: 'record.entry', action: 'scribble', keys: thenBack([[0, 0], [0.6, 1]], 7.8, 0.4) }, // prettier-ignore
      { mover: 'exchange.cord', action: 'connect', keys: thenBack([[0.5, 0], [0.8, 0.15], [2.4, 1]], 7.2, 0.4) }, // prettier-ignore
      { mover: 'exchange.drops', action: 'open', keys: thenBack([[2.3, 0], [3.8, 1.5]], 5.9, 1.0) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
