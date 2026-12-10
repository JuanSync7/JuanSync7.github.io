// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { definePart, num } from '../part.ts';

/** Devices that stand on a desk: a monitor with its terminal, a keyboard, a mouse, a laptop. */

/** The terminal's rows: how long each line is, in metres, at full. */
const ROWS = [0.4, 0.22, 0.44, 0.3, 0.16, 0.42, 0.26, 0.36];

export const monitor = definePart({
  id: 'monitor',
  name: 'Monitor',
  depicts: 'A desk monitor facing +x on a neck and base; its screen fills with terminal lines',
  labels: ['screen', 'terminal', 'monitor', 'display', 'coding', 'output', 'console', 'CLI', 'developer'],
  category: 'item',
  stands: 'top',
  front: 'x',
  from: 'adoption',
  params: { variant: { default: 0, min: 0, max: 2, means: 'which of three terminals it shows (whole number)' } },
  box: () => [-0.08, 0, -0.3, 0.08, 0.52, 0.3],
  foot: () => [-0.08, -0.1, 0.08, 0.1],
  movers: () => [
    { name: 'screen', pivot: [0, 0, 0], motions: ['reveal'], means: 'the terminal lines, typed in order' },
  ],
  build(k, p) {
    const variant = num(p, 'variant');
    k.object('body', () => {
      k.box(-0.08, 0, -0.1, 0.08, 0.015, 0.1);
      k.box(-0.04, 0.015, -0.025, -0.01, 0.22, 0.025);
      k.box(-0.01, 0.12, -0.3, 0.03, 0.52, 0.3);
      k.rect('x', 0.031, 0.14, -0.28, 0.5, 0.28, 'soft');
    });
    // A prompt and a line of output per row, in the order they are typed.
    k.moving('screen', [0, 0, 0], () => {
      ROWS.forEach((l, r) => {
        const y = 0.465 - r * 0.04;
        if (r % 2 === 0) k.line([[0.031, y + 0.011, -0.25], [0.031, y, -0.237], [0.031, y - 0.011, -0.25]], 'edge'); // prettier-ignore
        k.line([[0.031, y, -0.215], [0.031, y, -0.215 + l * (r % 2 === 0 ? 1 : (1 + ((variant + r) % 3)) / 3)]], 'edge'); // prettier-ignore
      });
    });
  },
});

export const keyboard = definePart({
  id: 'keyboard',
  name: 'Keyboard',
  depicts: 'A 46 cm keyboard with four rows of keys',
  labels: ['keyboard', 'input', 'typing', 'user input', 'command'],
  category: 'item',
  stands: 'top',
  front: 'any',
  from: 'adoption',
  box: () => [-0.08, 0, -0.23, 0.08, 0.026, 0.23],
  foot: () => [-0.08, -0.23, 0.08, 0.23],
  build(k) {
    k.object('body', () => {
      k.box(-0.08, 0, -0.23, 0.08, 0.025, 0.23);
      for (let r = 0; r < 4; r++) k.line([[-0.06 + r * 0.035, 0.026, -0.21], [-0.06 + r * 0.035, 0.026, 0.21]], 'faint'); // prettier-ignore
    });
  },
});

export const mouse = definePart({
  id: 'mouse',
  name: 'Mouse',
  depicts: 'A desk mouse, 8 by 5 cm',
  labels: ['mouse', 'pointer', 'click', 'user input'],
  category: 'item',
  stands: 'top',
  front: 'any',
  from: 'adoption',
  box: () => [-0.04, 0, -0.025, 0.04, 0.03, 0.025],
  foot: () => [-0.04, -0.025, 0.04, 0.025],
  build(k) {
    k.object('body', () => k.box(-0.04, 0, -0.025, 0.04, 0.03, 0.025));
  },
});

export const laptop = definePart({
  id: 'laptop',
  name: 'Laptop',
  depicts: 'An open laptop, its screen at the −x edge leaning back and facing +x, a keyboard and a trackpad',
  labels: ['laptop', 'user', 'team', 'client', 'developer', 'consumer', 'caller', 'customer'],
  category: 'item',
  stands: 'top',
  front: 'x',
  from: 'platform',
  box: () => [-0.2, 0, -0.18, 0.13, 0.265, 0.18],
  foot: () => [-0.13, -0.18, 0.13, 0.18],
  anchors: () => ({ port: { at: [0.01, 0.01, 0.18], kind: 'port', means: 'a lead out of its +z side' } }),
  build(k) {
    k.object('body', () => {
      k.box(-0.13, 0, -0.18, 0.13, 0.02, 0.18);
      k.rect('y', 0.021, -0.07, -0.15, 0.04, 0.15, 'faint');
      k.rect('y', 0.021, 0.06, -0.05, 0.11, 0.05, 'faint');
      k.at(
        [-0.13, 0.02, 0],
        0,
        () => {
          k.box(-0.015, 0, -0.18, 0, 0.25, 0.18);
          k.rect('x', 0.001, 0.02, -0.16, 0.23, 0.16, 'soft');
        },
        0,
        0.22,
      );
    });
  },
});
