import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** SkillEvaluator (radar, 23 November 2026): NVIDIA's tool that asks three separate questions of an agent
 *  skill. The first needs no model: a go/no-go gauge on the bench, the skill's card pushed into a slot cut to
 *  an agent's limit, so a description four characters over never loads. The second is a rack of pigeonholes,
 *  the catalogue the skill is compared with for overlap. The third runs a real agent in a locked sandbox,
 *  with and without the skill, and two meters grade the results. The working piece is the card going in.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);

const spec: Spec = {
  id: '2026-11-23-skillevaluator',
  day: '2026-11-23',
  source: 'repo: SkillEvaluator, NVIDIA’s tool that checks an agent skill in three tiers: well formed and loadable with no model, not overlapping a catalogue, and actually helpful in a sandbox', // prettier-ignore
  concepts: [
    { concept: 'skill check', why: 'the first tier is static: it reads the skill and reports whether each agent loads it, with no model', parts: ['gauge'] }, // prettier-ignore
    { concept: 'catalogue overlap', why: 'the second tier compares the skill with a whole catalogue for repeated guidance', parts: ['catalogue'] }, // prettier-ignore
    { concept: 'sandbox run', why: 'the third tier runs a real agent in a sandbox, with and without the skill', parts: ['way', 'sandbox', 'package'] }, // prettier-ignore
    { concept: 'graded score', why: 'the results are graded and the quality score is out of 100', parts: ['with-skill', 'without-skill'] }, // prettier-ignore
  ],
  floor: 2.3,
  parts: [
    { id: 'bench', part: 'workbench', at: [1.15, 0.45], role: 'host', means: 'the bench the checks run on' },
    { id: 'gauge', part: 'skill-gauge', at: [0.65, 0.45], on: 'bench.top', means: 'the harness check: does the skill’s card fit the agent’s limit' }, // prettier-ignore
    { id: 'with-skill', part: 'analogue-meter', at: [1.4, 0.45], on: 'bench.top', means: 'the score with the skill' }, // prettier-ignore
    { id: 'without-skill', part: 'analogue-meter', at: [1.8, 0.45], on: 'bench.top', means: 'the score without it' }, // prettier-ignore
    { id: 'catalogue', part: 'pigeonhole-sorter', at: [0.45, 1.6], means: 'the catalogue of skills the new one is compared with' }, // prettier-ignore
    { id: 'way', part: 'lane', at: [1.13, 1.95], params: { length: 0.7, width: 0.3 }, means: 'the way into the sandbox' }, // prettier-ignore
    { id: 'package', part: 'parcel', at: [0.95, 1.95], on: 'way.top', carried: true, means: 'the skill under test, carried into the sandbox' }, // prettier-ignore
    { id: 'sandbox', part: 'locked-cabinet', at: [1.75, 1.6], means: 'the sandbox the real agent runs in' },
  ],
  hot: 'gauge.label',
  signature: { part: 'gauge', noun: 'skill' },
  motion: {
    cycle: CYCLE,
    says: 'the skill’s card is pushed into the slot cut to the agent’s limit and loads, the catalogue is searched for a repeat, and the with-skill score climbs above the without', // prettier-ignore
    lead: 'swing',
    tracks: [
      { mover: 'gauge.card', action: 'slide', keys: there([[0, 0], [0.4, -0.04], [2.5, -0.435]]) }, // prettier-ignore
      { mover: 'gauge.label', action: 'slide', keys: there([[0, 0], [0.4, -0.04], [2.5, -0.435]]) }, // prettier-ignore
      { mover: 'package', action: 'travel', channel: 'moveX', keys: there([[0.4, 0], [2.4, 0.36]]) }, // prettier-ignore
      { mover: 'catalogue.slip', action: 'slide', keys: there([[0.6, 0], [2.2, 0.3]]) }, // prettier-ignore
      { mover: 'with-skill.needle', action: 'swing', keys: there([[0, 0], [0.8, -0.3], [2.6, -0.9]]) }, // prettier-ignore
      { mover: 'without-skill.needle', action: 'swing', keys: there([[0, 0], [0.8, 0.1], [2.6, 0.3]]) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
