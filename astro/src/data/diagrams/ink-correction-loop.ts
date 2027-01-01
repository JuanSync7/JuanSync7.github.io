import type { Diagram } from '../diagram';

// The article "Drawing with dice and noise": the loop one correction goes round, so that it is
// never made twice. The three ways a fix is kept are a table in the article, not boxes here.

export const DIAGRAMS: readonly Diagram[] = [
  {
    id: 'ink-correction-loop',
    w: 760,
    h: 300,
    key: 'arrows show what happens next · lit = where a correction is kept',
    caption:
      'One correction goes round the loop once. It is kept as code that cannot draw the fault, a test that fails if the fault comes back, or a written rule, so the next drawing starts with it already fixed.',
    nodes: [
      {
        id: 'look',
        title: 'Look at one stretch',
        sub: 'the newest drawing, as a visitor sees it',
        kind: 'box',
        x: 16,
        y: 16,
        w: 300,
        h: 96,
      },
      {
        id: 'say',
        title: 'Say what is wrong',
        sub: 'one thing, in one plain sentence',
        kind: 'box',
        x: 444,
        y: 16,
        w: 300,
        h: 96,
      },
      {
        id: 'keep',
        title: 'Keep the fix',
        sub: 'as a kernel, a check or a written rule',
        kind: 'lit',
        x: 444,
        y: 188,
        w: 300,
        h: 96,
      },
      {
        id: 'redraw',
        title: 'Draw it again',
        sub: 'every earlier fix still holds',
        kind: 'box',
        x: 16,
        y: 188,
        w: 300,
        h: 96,
      },
    ],
    edges: [
      {
        pts: [
          [320, 64],
          [440, 64],
        ],
      },
      {
        pts: [
          [594, 116],
          [594, 184],
        ],
      },
      {
        pts: [
          [440, 236],
          [320, 236],
        ],
      },
      {
        pts: [
          [166, 184],
          [166, 116],
        ],
      },
    ],
    labels: [],
    steps: [
      { label: 'look', text: 'Look at one stretch of the newest drawing, the way a visitor would see it.' },
      { label: 'say', text: 'Say what is wrong with it. One thing, in one plain sentence.' },
      {
        label: 'keep',
        text: 'Keep the fix as a kernel, a check or a written rule, so it cannot be lost.',
        core: true,
      },
      { label: 'redraw', text: 'Draw it again with every earlier fix still in place, then look again.' },
    ],
  },
];
