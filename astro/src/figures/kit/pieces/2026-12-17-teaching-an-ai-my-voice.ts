import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** Teaching an AI to write like me (post, 18 October 2026): a careful list of rules for how I write was
 *  followed in every draft, and none of the drafts sounded like me. You can't learn to play like a pianist from
 *  words about their playing; you learn it from the recordings. The rules stand on a music stand as sheet music,
 *  a page turning; the agent's draft types out on its screen; a reader sits apart to judge it blind; and the
 *  recordings play on the reel-to-reel, the tape winding on (the tape is the one working part).
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The reels turn steadily, one whole turn a cycle; the rest is told in the first half and rewound. */
const CYCLE = 6;
const TURN = 2 * Math.PI;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);

const spec: Spec = {
  id: '2026-12-17-teaching-an-ai-my-voice',
  day: '2026-12-17',
  source: 'post: rules for how I write are sheet music, followed in every draft and still not my voice; a voice is learned from the recordings, and a blind reader judges', // prettier-ignore
  concepts: [
    { concept: 'the rules', why: 'a description of my playing: every rule followed and the drafts still did not sound like me', parts: ['score'] }, // prettier-ignore
    { concept: 'the recordings', why: 'you learn a voice by hearing it, from samples I wrote with no AI near them', parts: ['recordings'] }, // prettier-ignore
    { concept: 'the drafts', why: 'agents write my documents now, and the drafts came back clean', parts: ['desk', 'draft'] }, // prettier-ignore
    { concept: 'a blind reader', why: 'a fresh reader with shuffled labels said which version read better and why', parts: ['reader'] }, // prettier-ignore
  ],
  floor: 2.0,
  parts: [
    { id: 'recordings', part: 'tape-recorder', at: [0.4, 0.5], means: 'the recordings, playing' },
    { id: 'score', part: 'music-stand', at: [1.45, 0.4], means: 'the rules, written down as sheet music' },
    { id: 'desk', part: 'table', at: [0.55, 1.45], params: { w: 0.8, d: 0.6, h: 0.85 }, means: 'the agent’s desk' }, // prettier-ignore
    { id: 'draft', part: 'monitor', at: [0.55, 1.45], on: 'desk.top', means: 'the agent’s draft, typed out' },
    { id: 'reader', part: 'office-chair', at: [1.45, 1.45], means: 'the blind reader’s seat' },
  ],
  hot: 'recordings.tape-a',
  signature: { part: 'score', noun: 'sheet music' },
  motion: {
    cycle: CYCLE,
    says: 'the recordings play, their tape winding on, while a page of the sheet music turns and the draft types out beside it', // prettier-ignore
    lead: 'spin',
    tracks: [
      ...(['reel-a', 'tape-a', 'reel-b', 'tape-b'] as const).map((m) => ({ mover: `recordings.${m}`, action: 'spin' as const, ease: 'steady' as const, keys: [[0, 0], [CYCLE, TURN]] as [number, number][] })), // prettier-ignore
      { mover: 'score.page', action: 'open', keys: there([[0.6, 0], [2.4, 2.7]]) }, // prettier-ignore
      { mover: 'draft.screen', action: 'type', keys: there([[0.2, 0], [2.2, 1]]) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
