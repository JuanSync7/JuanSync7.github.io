import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** skill-doctor (radar, 14 December 2026): a checker for agent skills that fail without an error, and a loop
 *  that measures whether a description makes the agent load its skill. Below stairs, a call comes in from the
 *  list of test prompts: one bell on the board answers and its name tag swings with it (the one working
 *  part), the other two hang still, and the meter on the kitchen table reads how often the right one rang.
 *  The skill's card rests at the go/no-go gauge beside it, and the installed skills stand in their card index.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The pull tips out by 0.7 s and is let back by 2.4 s. The bell hangs still, is at the top of its first swing
 *  at 0.8 s and on its way back from the far side at 2.6 s, so the two frames the audit compares show the call
 *  made and the bell ringing (R-HL-10). It is at the top of a swing at 3 s, where the second half of the cycle
 *  takes the same keys backwards: a second call, the bell swinging on and then hanging still, so the loop has
 *  no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);
const RING = there([[0, 0], [0.45, 0], [0.8, 0.55], [1.35, -0.55], [1.9, 0.55], [2.45, -0.55], [3, 0.55]]); // prettier-ignore

const spec: Spec = {
  id: '2026-12-14-skill-doctor',
  day: '2026-12-14',
  source: 'repo: skill-doctor, a checker for agent skills that silently fail to load, and a loop that measures in headless sessions whether a description will trigger its skill', // prettier-ignore
  concepts: [
    { concept: 'trigger', why: 'the agent loads a skill by matching the request against its description, and a weak one never fires', parts: ['board'] }, // prettier-ignore
    { concept: 'test prompts', why: 'a file of prompts that should load the skill and near misses that should not', parts: ['prompts'] }, // prettier-ignore
    { concept: 'static check', why: 'the checker reads every SKILL.md with no model and exits 1 on a skill that will not load', parts: ['gauge'] }, // prettier-ignore
    { concept: 'recall', why: 'the eval reports the share of should-trigger prompts that loaded the skill', parts: ['rate'] }, // prettier-ignore
    { concept: 'installed skills', why: 'it scans every skill installed, personal, project and plugin', parts: ['skills'] }, // prettier-ignore
  ],
  floor: 2.2,
  parts: [
    { id: 'board', part: 'bell-board', at: [0.3, 0.98], means: 'the trigger: one call, and only the bell with the right name answers' }, // prettier-ignore
    { id: 'kitchen', part: 'table', at: [1.55, 1.6], params: { w: 1.1, d: 0.7 }, role: 'host', means: 'the kitchen table the checks are made at' }, // prettier-ignore
    { id: 'gauge', part: 'skill-gauge', at: [1.38, 1.6], on: 'kitchen.top', means: 'the static check: a skill card that fits the limits, or does not load' }, // prettier-ignore
    { id: 'rate', part: 'analogue-meter', at: [1.92, 1.7], on: 'kitchen.top', means: 'recall, the share of calls the right bell answered' }, // prettier-ignore
    { id: 'prompts', part: 'lectern', at: [0.55, 1.95], means: 'the list of test prompts, those that should ring and the near misses' }, // prettier-ignore
    { id: 'skills', part: 'card-catalogue', at: [1.8, 0.45], means: 'the installed skills, each known to the agent by a name and a description' }, // prettier-ignore
  ],
  hot: 'board.tag',
  signature: { part: 'board', noun: 'trigger' },
  motion: {
    cycle: CYCLE,
    says: 'a test prompt pulls the call lever, the one bell whose name tag matches swings and the others hang still, and the meter rises to the share of calls that were answered', // prettier-ignore
    lead: 'swing',
    tracks: [
      { mover: 'board.bell', action: 'swing', keys: RING },
      { mover: 'board.tag', action: 'swing', keys: RING },
      { mover: 'board.pull', action: 'swing', keys: there([[0.2, 0], [0.7, 0.9], [1.3, 0.9], [2.4, 0]]) }, // prettier-ignore
      { mover: 'rate.needle', action: 'swing', keys: there([[0, 1.05], [0.8, 0.9], [2.4, -0.84]]) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
