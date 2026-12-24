import { composed } from '../hiddencompose';
import { thenBack, type Spec } from '../hidden-parts/index.ts';

/** Build the bump, not the sign (post, 18 October 2026): a rule in a file is a speed-limit sign, which holds
 *  only if a driver sees it, reads it and obeys it; a check that runs is a speed bump, which holds with nobody
 *  reading anything. The 1,016-line rule file is a cabinet of filed rules; the bump is already built across
 *  the road, its sign beside it, and the agent's work waits at it, held by the road itself.
 *
 *  Beats, in the post's order ("before anything goes into a file, I ask whether a script can check it"):
 *  1. the file's drawer slides open and a rule is lifted out of it (the one working part), to be written
 *     as a check;
 *  2. the check runs over the whole tree in CI, its terminal typing the output;
 *  3. the check marks its verdict, a cross: it caught what the rule only asked for;
 *  and all the while the work stays at the bump, still.
 *  Then, as in the world: the rule goes back in the file as one line pointing at the check, the drawer shuts,
 *  and the terminal's screen clears for the next build.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** Three beats over 8 s, each held, then put away by its own action; all at rest from 7 s until the loop joins. */
const CYCLE = 8;
const CLEAR = 6.6;
const OPEN = [
  [0.15, 0],
  [1.2, 0.55],
] as const;

const spec: Spec = {
  id: '2026-12-22-build-the-bump-not-the-sign',
  day: '2026-12-22',
  source: 'post: a rule in a file is a sign that holds only if it is read; a check that runs is a speed bump that holds the rule in the road itself', // prettier-ignore
  concepts: [
    { concept: 'the bump', why: 'a speed bump needs nobody to read it, remember it or agree with it', parts: ['road'] }, // prettier-ignore
    { concept: 'the rule file', why: 'a rule file that reached 1,016 lines, each holding only if an agent read it at the right moment', parts: ['rules'] }, // prettier-ignore
    { concept: 'the check', why: 'a check counts only if it runs over the whole tree, every time, in CI', parts: ['ci'] }, // prettier-ignore
    { concept: 'the work', why: 'whatever the agent made meets the rule where the road holds it', parts: ['work'] }, // prettier-ignore
  ],
  floor: 2.2,
  parts: [
    { id: 'rules', part: 'filing-cabinet', at: [0.4, 0.37], means: 'the 1,016-line rule file, its rules filed away' },
    { id: 'desk', part: 'table', at: [1.65, 0.33], params: { w: 0.9, d: 0.5, h: 0.95 }, role: 'host', means: 'the CI desk' }, // prettier-ignore
    { id: 'ci', part: 'check-terminal', at: [1.65, 0.33], on: 'desk.top', params: { cross: 1 }, means: 'the check that runs over the whole tree' }, // prettier-ignore
    { id: 'road', part: 'speed-hump', at: [1.1, 1.55], means: 'the road with the bump across it and the sign beside it' }, // prettier-ignore
    { id: 'work', part: 'parcel', at: [0.4, 1.75], on: 'road.road', means: 'the agent’s work, waiting at the bump' }, // prettier-ignore
  ],
  hot: 'rules.sheet',
  signature: { part: 'road', noun: 'bump' },
  motion: {
    cycle: CYCLE,
    says: 'a rule is taken out of the file to be written as a check, the check runs over the whole tree and marks its verdict, and the work waits at the bump the road already holds', // prettier-ignore
    lead: 'tick',
    tracks: [
      { mover: 'rules.drawer', action: 'slide', keys: thenBack(OPEN, 5.8, 0.6) },
      { mover: 'rules.sheet', action: 'slide', keys: thenBack(OPEN, 5.8, 0.6) },
      { mover: 'rules.sheet', action: 'lift', channel: 'moveY', keys: thenBack([[1.0, 0], [2.6, 0.42]], 5.0, 0.7) }, // prettier-ignore
      { mover: 'ci.output', action: 'type', keys: thenBack([[2.6, 0], [3.5, 1]], CLEAR, 0.4) }, // prettier-ignore
      { mover: 'ci.verdict', action: 'tick', keys: thenBack([[3.5, 0], [4.3, 1]], CLEAR, 0.4) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
