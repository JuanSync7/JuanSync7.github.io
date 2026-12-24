import type { Diagram } from '../diagram';

// The Lab page of the `ink-mountain` template: how one seed number becomes an endless ink
// journey, in plain words.

export const DIAGRAMS: readonly Diagram[] = [
  {
    id: 'ink-mountain-pipeline',
    w: 760,
    h: 472,
    key: 'arrows show what feeds what · lit = where the drawing rules live',
    caption:
      'How the landscape is made. Nothing is a stored picture. One seed number starts the journey. Slow waves decide the kind of country as it goes, and dice made from the seed decide what stands in each stretch of the scroll. Fixed recipes turn those rolls into brush marks, with fine noise giving every line its wobble. Each stretch is drawn once and kept, and every frame only slides and fills what is kept.',
    nodes: [
      {
        id: 'seed',
        title: 'The seed',
        sub: 'one number, in the page address',
        kind: 'box',
        x: 16,
        y: 16,
        w: 152,
        h: 96,
      },
      {
        id: 'scene',
        title: 'Slow waves',
        sub: 'drift as the scroll goes · calm lake or steep gorge · which trees and boats · how busy',
        kind: 'box',
        x: 244,
        y: 16,
        w: 196,
        h: 96,
      },
      {
        id: 'dice',
        title: 'Dice for each stretch',
        sub: 'made from the seed and the stretch’s number · decide what stands where',
        kind: 'box',
        x: 516,
        y: 16,
        w: 228,
        h: 96,
      },
      {
        id: 'recipes',
        title: 'Recipes',
        sub: 'a pine, a temple, a boat: each a fixed way to draw it, filled in by the dice',
        kind: 'lit',
        x: 516,
        y: 188,
        w: 228,
        h: 96,
      },
      {
        id: 'marks',
        title: 'Saved brush marks',
        sub: 'each stretch is drawn once, when it scrolls in, and kept',
        kind: 'box',
        x: 244,
        y: 188,
        w: 196,
        h: 96,
      },
      {
        id: 'frame',
        title: 'Every frame',
        sub: 'slide the marks, far ones slower · fill back to front',
        kind: 'box',
        x: 16,
        y: 188,
        w: 152,
        h: 96,
      },
      {
        id: 'noise',
        title: 'Fine noise',
        sub: 'wobbles every line and shapes ridges and banks · never decides what stands where',
        kind: 'box',
        x: 516,
        y: 360,
        w: 228,
        h: 96,
      },
    ],
    edges: [
      {
        pts: [
          [172, 64],
          [240, 64],
        ],
      },
      {
        pts: [
          [444, 64],
          [512, 64],
        ],
      },
      {
        pts: [
          [630, 116],
          [630, 184],
        ],
      },
      {
        pts: [
          [630, 356],
          [630, 288],
        ],
      },
      {
        pts: [
          [512, 236],
          [444, 236],
        ],
      },
      {
        pts: [
          [240, 236],
          [172, 236],
        ],
      },
    ],
    labels: [],
    steps: [
      {
        label: 'seed',
        text: 'The seed is one number in the page address. The same seed always gives the same journey, starting at the same hour.',
      },
      {
        label: 'waves',
        text: 'Slow waves of smooth noise, each far longer than a mountain, decide the kind of country as the scroll goes: how tall and sharp the mountains are, which trees and boats belong, and how often temples, rivers and ponds appear.',
      },
      {
        label: 'dice',
        text: 'The scroll is cut into numbered stretches. Each gets its own dice, made from the seed and its number, which decide what stands there and where.',
      },
      {
        label: 'recipes',
        text: 'A recipe is a fixed way to draw one thing, such as a pine or a temple. The dice fill in its numbers. The drawing rules live here.',
        core: true,
      },
      {
        label: 'noise',
        text: 'Fine noise gives every brush line its wobble and shapes the ridges and banks. It never decides what stands where.',
      },
      { label: 'marks', text: 'A stretch is drawn once, when it scrolls into view, and its brush marks are kept.' },
      {
        label: 'frame',
        text: 'Every frame slides the kept marks sideways, far ones slower than near ones, and fills them from back to front.',
      },
    ],
  },
];
