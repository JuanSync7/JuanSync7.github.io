import type { Diagram } from '../diagram';

// The /learn article on hatching (`hatching-for-depth`): how one light turns into the strokes on a face.

export const DIAGRAMS: readonly Diagram[] = [
  {
    id: 'hatch-tone',
    w: 760,
    h: 472,
    key: 'arrows show what feeds what · lit = the one number everything follows',
    caption:
      'How a face gets its strokes. The light and the way the face points give it one number, its tone, from 0 for a face lit full on to 1 for a face in shadow. The tone alone sets how close the strokes sit, how dark and how thick they are.',
    nodes: [
      {
        id: 'light',
        title: 'One light',
        sub: 'high and to one side · the same for every face',
        kind: 'box',
        x: 16,
        y: 16,
        w: 212,
        h: 96,
      },
      {
        id: 'face',
        title: 'Which way the face points',
        sub: 'up, to the left, to the right, or anywhere between',
        kind: 'box',
        x: 532,
        y: 16,
        w: 212,
        h: 96,
      },
      {
        id: 'tone',
        title: 'The tone of the face',
        sub: 'one number · 0 faces the light, 1 faces away',
        kind: 'lit',
        x: 268,
        y: 188,
        w: 224,
        h: 96,
      },
      {
        id: 'strokes',
        title: 'The strokes',
        sub: 'closer together, darker and thicker as the tone rises · a crossing set only in the darkest',
        kind: 'box',
        x: 268,
        y: 360,
        w: 224,
        h: 96,
      },
    ],
    edges: [
      {
        pts: [
          [122, 116],
          [122, 236],
          [264, 236],
        ],
      },
      {
        pts: [
          [638, 116],
          [638, 236],
          [496, 236],
        ],
      },
      {
        pts: [
          [380, 288],
          [380, 356],
        ],
      },
    ],
    labels: [],
    steps: [
      {
        label: 'light',
        text: 'There is one light, high and to one side, and it is the same for every face of the drawing.',
      },
      { label: 'face', text: 'Each face points somewhere: up, to the left, to the right, or anywhere between.' },
      {
        label: 'tone',
        text: 'The light and the way the face points give the face one number, its tone: 0 when it faces the light, 1 when it faces away.',
        core: true,
      },
      {
        label: 'strokes',
        text: 'The tone sets the strokes. As it rises they sit closer together and get darker and thicker, and only the darkest faces get a second, crossing set.',
      },
    ],
  },
];
