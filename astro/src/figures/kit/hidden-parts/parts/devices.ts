// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act } from '../actions.ts';
import { definePart, num, toneOf } from '../part.ts';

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
    {
      name: 'screen',
      pivot: [0, 0, 0],
      does: [act('type', 'reveal', [0, 1], 'the monitor’s screen')],
      means: 'the terminal lines, typed in order',
    },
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

/** The terminal's case (x, z half-sides and height), its screen on +z, and the tick drawn when a run passes. */
const [TW, TD, TH] = [0.2, 0.17, 0.36];
const SCREEN = [-0.15, 0.1, 0.15, 0.32] as const;

export const checkTerminal = definePart({
  id: 'check-terminal',
  name: 'Terminal with a verdict',
  depicts:
    'A boxy desk terminal, 40 by 34 by 36 cm, its screen on +z: lines of test output typed in, then a large tick (or a cross) drawn over them',
  labels: ['test run', 'CI', 'verdict', 'pass', 'test result', 'green build', 'lint', 'assertion', 'test runner', 'checks'], // prettier-ignore
  category: 'item',
  stands: 'top',
  front: 'z',
  from: 'library',
  params: { cross: { default: 0, min: 0, max: 1, means: '0 draws a tick (the run passed), 1 a cross (it failed)' } },
  box: () => [-TW, 0, -TD, TW, TH, TD + 0.002],
  foot: () => [-TW, -TD, TW, TD],
  movers: () => [
    {
      name: 'output',
      pivot: [0, 0, TD],
      does: [act('type', 'reveal', [0, 1], 'the terminal’s screen')],
      means: 'the test output, typed line by line',
    },
    { name: 'verdict', pivot: [0, 0, TD], does: [act('tick', 'reveal', [0, 1], 'the output it marks')], means: 'the tick or cross, drawn stroke by stroke over the output' }, // prettier-ignore
  ],
  hot: ['verdict'],
  build(k, p, o) {
    const [x0, y0, x1, y1] = SCREEN;
    k.object('body', () => {
      k.box(-TW, 0, -TD, TW, 0.03, TD);
      k.box(-TW + 0.01, 0.03, -TD + 0.02, TW - 0.01, TH, TD);
      k.rect('z', TD + 0.001, x0 - 0.02, y0 - 0.02, x1 + 0.02, y1 + 0.02, 'soft');
      k.rect('z', TD + 0.001, x0, y0, x1, y1, 'faint');
      for (let i = 0; i < 5; i++) k.line([[TW - 0.009, 0.08 + i * 0.04, -0.1], [TW - 0.009, 0.08 + i * 0.04, 0.1]], 'faint'); // prettier-ignore
    });
    const z = 0.002;
    k.moving('output', [0, 0, TD], () => {
      for (let r = 0; r < 7; r++) k.line([[x0 + 0.015, y1 - 0.02 - r * 0.028, z], [x0 + 0.03 + ((r * 7) % 5) * 0.04, y1 - 0.02 - r * 0.028, z]], 'soft'); // prettier-ignore
    });
    const tier = toneOf(o, 'verdict');
    const zz = z + 0.0005;
    k.moving('verdict', [0, 0, TD], () => {
      if (num(p, 'cross') >= 0.5) {
        k.line(
          [
            [-0.08, y0 + 0.03, zz],
            [0.08, y1 - 0.03, zz],
          ],
          tier,
        );
        k.line(
          [
            [-0.08, y1 - 0.03, zz],
            [0.08, y0 + 0.03, zz],
          ],
          tier,
        );
      } else
        k.line(
          [
            [-0.09, 0.22, zz],
            [-0.03, y0 + 0.03, zz],
            [0.1, y1 - 0.02, zz],
          ],
          tier,
        );
    });
  },
});
