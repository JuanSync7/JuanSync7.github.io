// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { CARRIED } from '../actions.ts';
import { definePart } from '../part.ts';

/** Workpieces that ride a belt: plain small tokens, each filled with the signal when hot (hotFill solid). */

export const cube = definePart({
  id: 'cube',
  name: 'Workpiece, square',
  depicts: 'A 15 cm cube riding a belt: work in one typed form',
  labels: ['work item', 'artifact', 'output', 'unit of work', 'typed data', 'square input', 'product'],
  category: 'item',
  stands: 'any',
  front: 'any',
  from: 'agents',
  box: () => [-0.075, 0, -0.075, 0.075, 0.15, 0.075],
  foot: () => [-0.075, -0.075, 0.075, 0.075],
  carried: CARRIED,
  hot: ['body'],
  hotFill: { body: 'solid' },
  build(k, _p, o) {
    const hot = o.hot === 'body';
    k.object('body', () => k.box(-0.075, 0, -0.075, 0.075, 0.15, 0.075, hot ? { fill: 'signal', tier: 'hot' } : {}));
  },
});

export const puck = definePart({
  id: 'puck',
  name: 'Workpiece, round',
  depicts: 'A 16 cm puck riding a belt: work in the other typed form',
  labels: ['work item', 'artifact', 'output', 'unit of work', 'typed data', 'round output', 'token'],
  category: 'item',
  stands: 'any',
  front: 'any',
  from: 'agents',
  box: () => [-0.08, 0, -0.08, 0.08, 0.13, 0.08],
  foot: () => [-0.08, -0.08, 0.08, 0.08],
  carried: CARRIED,
  hot: ['body'],
  hotFill: { body: 'solid' },
  build(k, _p, o) {
    const hot = o.hot === 'body';
    k.object('body', () => k.cyl(0, 0, 0, 0.08, 0.13, hot ? { fill: 'signal', tier: 'hot' } : {}));
  },
});
