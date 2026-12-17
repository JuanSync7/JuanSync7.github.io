import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** Figure Police (radar, 12 December 2026): a tool that shrinks a figure to the column it will be printed in
 *  and audits it there with twelve fixed rules. The figure is made on the wide screen at the back; on the
 *  proofing desk in front it lies once as drawn and once in a printed column, and the gauge (the one working
 *  part) slides down the column to the chart's labels. On the bench the rules print their verdict and the
 *  score's needle falls; the chair is the reviewer the audit runs ahead of.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const DEG = Math.PI / 180;

/** The gauge starts at the head of the column, is part way down at 0.8 s and on the labels by 1.8 s; the rules
 *  have printed a cross and the needle has fallen by 2.6 s, so the two frames the audit compares show the
 *  measuring, then the verdict (R-HL-10). The second half of the cycle rewinds it, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);
const SLIDE = there([[0, -0.25], [0.4, -0.25], [0.8, -0.22], [2, 0.17]]); // prettier-ignore

const spec: Spec = {
  id: '2026-12-12-figure-police',
  day: '2026-12-12',
  source: 'repo: Figure Police, which shrinks a figure to its printed column width and audits it there with twelve fixed rules, a score and a contact sheet', // prettier-ignore
  concepts: [
    { concept: 'figure at print width', why: 'a figure is audited at its actual printed column width, where a 10-point label can shrink under 6 points', parts: ['proof'] }, // prettier-ignore
    { concept: 'wide screen', why: 'plots look crisp in a browser tab or a full-screen notebook and break in print', parts: ['screen', 'keys'] }, // prettier-ignore
    { concept: 'twelve rules', why: 'twelve deterministic rules each answer pass, fail or warning with evidence', parts: ['rules'] }, // prettier-ignore
    { concept: 'readiness score', why: 'the Print Readiness Score runs from 0 to 100 and can gate a pipeline', parts: ['score'] }, // prettier-ignore
    { concept: 'reviewer', why: 'the audit flags failures before reviewers or typesetters do', parts: ['reader'] },
  ],
  floor: 2.0,
  parts: [
    { id: 'desk', part: 'table', at: [0.45, 0.6], params: { w: 0.7, d: 1.0, h: 0.8 }, role: 'host', means: 'the desk the figure is made at' }, // prettier-ignore
    { id: 'screen', part: 'monitor', at: [0.35, 0.6], on: 'desk.top', params: { variant: 1 }, means: 'the wide screen the figure looks fine on' }, // prettier-ignore
    { id: 'keys', part: 'keyboard', at: [0.62, 0.6], on: 'desk.top', means: 'where the plotting script is written' }, // prettier-ignore
    { id: 'bench', part: 'table', at: [1.45, 0.4], params: { w: 0.9, d: 0.5, h: 0.9 }, role: 'host', means: 'the bench the rules and the score stand on' }, // prettier-ignore
    { id: 'rules', part: 'check-terminal', at: [1.2, 0.4], on: 'bench.top', params: { cross: 1 }, means: 'the twelve rules, printing a fail' }, // prettier-ignore
    { id: 'score', part: 'analogue-meter', at: [1.68, 0.4], on: 'bench.top', means: 'the Print Readiness Score' },
    { id: 'reader', part: 'office-chair', at: [0.45, 1.65], means: 'the reviewer who would have met the figure in print' }, // prettier-ignore
    { id: 'proof', part: 'figure-proof-desk', at: [1.4, 1.4], means: 'the figure as drawn and in its printed column' }, // prettier-ignore
  ],
  hot: 'proof.gauge',
  signature: { part: 'proof', noun: 'figure' },
  motion: {
    cycle: CYCLE,
    says: 'the gauge slides down the printed column to the chart’s labels, then the rules print a fail and the score falls', // prettier-ignore
    lead: 'slide',
    tracks: [
      { mover: 'proof.edge', action: 'slide', keys: SLIDE },
      { mover: 'proof.gauge', action: 'slide', keys: SLIDE },
      { mover: 'screen.screen', action: 'type', keys: there([[0.8, 0], [2.4, 1]]) }, // prettier-ignore
      { mover: 'rules.output', action: 'type', keys: there([[0.8, 0], [2.2, 1]]) }, // prettier-ignore
      { mover: 'rules.verdict', action: 'tick', keys: there([[2, 0], [2.5, 1]]) }, // prettier-ignore
      { mover: 'score.needle', action: 'swing', keys: there([[0, -55 * DEG], [1.6, -55 * DEG], [2.4, 55 * DEG]]) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
