import { composed } from '../hiddencompose';
import type { Spec } from '../hidden-parts/index.ts';

/** open-diagram (radar, 28 November 2026): a Python library that draws architecture diagrams from a short
 *  script and refuses to finish while the picture has a fault: panels closer than the minimum gap, a line
 *  through a box it does not join, a label on a box. Each fault comes back named, with its fix. The board
 *  stands at the back with its panels and lines; the clearance gauge comes down into the gap between two
 *  panels, the working piece. At the front the keyboard the script is typed on, the check command that prints the named errors and
 *  the plotter that draws the clean diagram; at the back the instruction file that maps each error to its fix.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const spec: Spec = {
  id: '2026-11-28-open-diagram',
  day: '2026-11-28',
  source: 'repo: open-diagram, a Python library that draws a diagram from a short script and fails the build, with each fault named, while two panels are too close or a line runs through a box', // prettier-ignore
  concepts: [
    { concept: 'diagram script', why: 'the diagram is a short script an engineer or agent writes', parts: ['keyboard'] }, // prettier-ignore
    { concept: 'diagram', why: 'panels linked by lines, drawn to a layout that has to pass its checks', parts: ['board'] }, // prettier-ignore
    { concept: 'named errors', why: 'the check command raises a list of problems, each named', parts: ['check'] },
    { concept: 'fix guide', why: 'a skill maps each error to its fix', parts: ['guide'] },
    { concept: 'rendered file', why: 'the clean diagram is written out as an SVG and a PNG and kept beside the code', parts: ['plotter', 'file', 'archive'] }, // prettier-ignore
  ],
  floor: 2.1,
  parts: [
    { id: 'guide', part: 'lectern', at: [0.2, 0.62], means: 'the instruction file that maps each error to its fix' }, // prettier-ignore
    { id: 'board', part: 'diagram-board', at: [1.5, 0.55], means: 'the diagram: panels, lines and the gap between them' }, // prettier-ignore
    { id: 'archive', part: 'filing-cabinet', at: [0.9, 0.4], means: 'the diagrams kept beside the code' },
    { id: 'desk', part: 'table', at: [1.0, 1.55], params: { w: 1.7, d: 0.9, h: 0.75 }, role: 'host', means: 'the desk the script is run from' }, // prettier-ignore
    { id: 'plotter', part: 'chart-recorder', at: [0.65, 1.55], on: 'desk.top', means: 'the plotter that draws the clean diagram' }, // prettier-ignore
    { id: 'check', part: 'check-terminal', at: [1.35, 1.55], on: 'desk.top', means: 'the check command that raises the named errors' }, // prettier-ignore
    { id: 'keyboard', part: 'keyboard', at: [1.7, 1.55], on: 'desk.top', means: 'where the diagram script is typed' },
    { id: 'file', part: 'puck', at: [1.92, 0.35], carried: true, means: 'the clean diagram, written out as a file' },
  ],
  hot: 'board.gauge',
  signature: { part: 'board', noun: 'diagram' },
  motion: {
    cycle: 5,
    says: 'the clearance gauge comes down into the gap between two panels and fits, the lines between the panels are drawn in, and the clean diagram is plotted and written out', // prettier-ignore
    tracks: [
      { mover: 'board.gauge', channel: 'moveY', keys: [[0, 0], [0.4, -0.05], [2.2, -0.4], [3.8, -0.4], [4.6, 0]] }, // prettier-ignore
      { mover: 'board.links', channel: 'reveal', keys: [[1.2, 0], [2.4, 1], [4, 1], [4.6, 0]] }, // prettier-ignore
      { mover: 'plotter.gantry', channel: 'moveX', keys: [[0.4, 0], [2.6, 0.5], [4, 0.5], [4.6, 0]] }, // prettier-ignore
      { mover: 'file', channel: 'moveZ', keys: [[0.4, 0], [2.4, 0.55]], shown: [0, 4.6] }, // prettier-ignore
    ],
  },
};

export default composed(spec);
