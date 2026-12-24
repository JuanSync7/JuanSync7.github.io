import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** Teaching an AI to write like me (post, 18 October 2026): a careful list of rules for how I write was
 *  followed in every draft, and none of the drafts sounded like me. You can't learn to play like a pianist from
 *  words about their playing; you learn it from the recordings.
 *
 *  Beats, in the post's order of cause: the recordings play on the reel-to-reel (the voice the drafts lack; the
 *  reels and their tape turn one steady turn a cycle, an endless action that needs no return); the agent goes
 *  through its rules, a page of the sheet music turned (every rule was followed); then its draft types out on the
 *  screen beside them. A reader sits apart to judge it blind. Back by real actions: the draft's screen clears at
 *  once, then the page is turned back to the first for the next draft.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The reels turn steadily, one whole turn a cycle. */
const CYCLE = 8;
const TURN = 2 * Math.PI;

const spec: Spec = {
  id: '2026-12-22-teaching-an-ai-my-voice',
  day: '2026-12-22',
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
    says: 'the recordings play, their tape winding on; the agent turns a page of its rules, the sheet music; then the draft types out beside them, every rule followed', // prettier-ignore
    lead: 'spin',
    tracks: [
      ...(['reel-a', 'tape-a', 'reel-b', 'tape-b'] as const).map((m) => ({ mover: `recordings.${m}`, action: 'spin' as const, ease: 'steady' as const, keys: [[0, 0], [CYCLE, TURN]] as [number, number][] })), // prettier-ignore
      { mover: 'score.page', action: 'open', keys: thenBack([[0.5, 0], [1.8, 2.7]], 6.0, 1.0) }, // prettier-ignore
      { mover: 'draft.screen', action: 'type', keys: thenBack([[1.5, 0], [3.4, 1]], 5.4, 0.4) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
