import type { Diagram } from '../diagram';

// The /learn article on hatching (`hatching-for-depth`): the whole drawing, from the brief to the checks.

export const DIAGRAMS: readonly Diagram[] = [
  {
    id: 'hatch-pipeline',
    w: 760,
    h: 472,
    key: 'arrows show what feeds what · lit = where the depth comes from',
    caption:
      'The whole drawing, in the order it is built. The brief fixes what the object is and how far to draw it. The shapes come next, then the light and the tone, then the strokes in your own inks. The checks read the finished picture, and anything they catch goes back to the shapes.',
    nodes: [
      {
        id: 'brief',
        title: 'The brief',
        sub: 'the parts that make it this object · photos to check against · how far to draw',
        kind: 'box',
        x: 16,
        y: 16,
        w: 196,
        h: 96,
      },
      {
        id: 'shapes',
        title: 'Shapes and planes',
        sub: 'each part as a solid · bevels, raised blocks, sunken decks, holes with walls',
        kind: 'box',
        x: 288,
        y: 16,
        w: 196,
        h: 96,
      },
      {
        id: 'tone',
        title: 'Light and tone',
        sub: 'one light gives every face its tone',
        kind: 'lit',
        x: 560,
        y: 16,
        w: 184,
        h: 96,
      },
      {
        id: 'strokes',
        title: 'Strokes',
        sub: 'spacing, shade and weight from the tone',
        kind: 'box',
        x: 560,
        y: 188,
        w: 184,
        h: 96,
      },
      {
        id: 'picture',
        title: 'The picture',
        sub: 'a vector drawing, back to front',
        kind: 'box',
        x: 288,
        y: 188,
        w: 196,
        h: 96,
      },
      {
        id: 'checks',
        title: 'The checks',
        sub: 'read the picture · ink follows tone, nothing floats, every hole has a back',
        kind: 'box',
        x: 16,
        y: 188,
        w: 196,
        h: 96,
      },
      {
        id: 'palette',
        title: 'Your inks',
        sub: 'a strong ink, a soft ink and the paper',
        kind: 'box',
        x: 560,
        y: 360,
        w: 184,
        h: 96,
      },
    ],
    edges: [
      {
        pts: [
          [216, 64],
          [284, 64],
        ],
      },
      {
        pts: [
          [488, 64],
          [556, 64],
        ],
      },
      {
        pts: [
          [652, 116],
          [652, 184],
        ],
      },
      {
        pts: [
          [556, 236],
          [488, 236],
        ],
      },
      {
        pts: [
          [284, 236],
          [216, 236],
        ],
      },
      {
        pts: [
          [652, 356],
          [652, 288],
        ],
      },
    ],
    labels: [],
    steps: [
      {
        label: 'brief',
        text: 'The brief fixes the parts that make the object itself, the photos to check it against, and how far to take the drawing.',
      },
      {
        label: 'shapes',
        text: 'Each part becomes a solid with its own planes: bevels, raised blocks, sunken decks, and holes with walls.',
      },
      { label: 'tone', text: 'One light gives every face of every solid its tone.', core: true },
      { label: 'strokes', text: 'The tone sets each face’s strokes: how close, how dark and how thick.' },
      { label: 'inks', text: 'The strokes take their colours from your inks: a strong ink, a soft ink and the paper.' },
      { label: 'picture', text: 'The faces are drawn from back to front into one vector picture.' },
      {
        label: 'checks',
        text: 'The checks read the finished picture: the ink follows the tone, nothing floats, every hole has a back. What they catch goes back to the shapes.',
      },
    ],
  },
];
