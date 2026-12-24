// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';

/** A speedrunner's corner: a CRT television and a games console on a low cabinet, a controller in front. */

/** The cabinet's half-depth (x), half-width (z) and top; the television's back, front and top. */
const [CX, CZ, CT] = [0.25, 0.42, 0.45];
const [TX0, TX1, TY] = [-0.22, 0.12, 0.84];
/** The console's z span and top, the memory-card slot's x depth, y and z ranges. */
const [KZ0, KZ1, KT, KX0, KX1] = [0.17, 0.4, 0.53, -0.14, 0.14];
const [SX, SY0, SY1, SZ0, SZ1] = [0.06, 0.48, 0.505, 0.27, 0.31];

export const gameConsole = definePart({
  id: 'game-console',
  name: 'Games console and CRT on a cabinet',
  depicts:
    'A speedrunner’s corner, 50 by 84 cm and 84 cm high: a low TV cabinet with two doors, a 14-inch CRT television on it, a games console beside the set with a memory card in its slot, and a controller on the cabinet’s front edge. The memory card holds the save states a runner reloads to practise one hard jump again and again',
  labels: ['speedrun', 'speedrunner', 'save state', 'save point', 'game', 'games console', 'video game', 'practice', 'retry', 'reload', 'simulation run', 'try again'], // prettier-ignore
  category: 'machine',
  stands: 'floor',
  front: 'x',
  from: '2026-12-17-silicon-vs-software',
  box: () => [-CX, 0, -CZ, CX, TY, CZ],
  foot: () => [-CX, -CZ, CX, CZ],
  movers: () => [
    { name: 'card', pivot: [SX, SY0, (SZ0 + SZ1) / 2], does: [act('slide', 'moveX', [0, 0.06], 'the console’s card slot')], means: 'the memory card with the save state: moveX 0 in its slot, 0.06 pulled out' }, // prettier-ignore
  ],
  hot: ['card'],
  build(k, _p, o) {
    k.object('cabinet', () => {
      k.box(-CX, 0, -CZ, CX, 0.05, CZ);
      k.box(-CX, 0.05, -CZ, CX, CT, CZ);
      k.rect('x', CX + 0.001, 0.08, -CZ + 0.03, CT - 0.04, -0.01, 'soft');
      k.rect('x', CX + 0.001, 0.08, 0.01, CT - 0.04, CZ - 0.03, 'soft');
      for (const z of [-0.05, 0.05]) k.line([[CX + 0.001, 0.22, z], [CX + 0.001, 0.3, z]], 'soft'); // prettier-ignore
    });
    k.object('television', () => {
      k.box(TX0, CT, -0.36, TX0 + 0.14, CT + 0.3, 0.1);
      k.box(TX0 + 0.14, CT, -0.4, TX1, TY, 0.14);
      // The screen's bezel and the slightly rounded glass inside it, a hair proud of the front.
      k.rect('x', TX1 + 0.001, CT + 0.05, -0.37, TY - 0.04, 0.07, 'soft');
      k.line([[TX1 + 0.001, CT + 0.08, -0.34], [TX1 + 0.001, TY - 0.07, -0.34], [TX1 + 0.001, TY - 0.07, 0.04], [TX1 + 0.001, CT + 0.08, 0.04], [TX1 + 0.001, CT + 0.08, -0.34]], 'faint'); // prettier-ignore
      for (const z of [0.1, 0.12]) k.circle([TX1 + 0.001, CT + 0.2, z], 0.008, 'x', 'soft', 10);
    });
    k.object(
      'console',
      () => {
        // Built round the card slot, so the card runs in a hollow.
        k.box(KX0, CT, KZ0, SX, KT, KZ1);
        k.box(SX, CT, KZ0, KX1, SY0, KZ1);
        k.box(SX, SY1, KZ0, KX1, KT, KZ1);
        k.box(SX, SY0, KZ0, KX1, SY1, SZ0);
        k.box(SX, SY0, SZ1, KX1, SY1, KZ1);
        k.circle([KX1 + 0.001, 0.505, 0.21], 0.012, 'x', 'soft', 12);
        k.line([[KX0 + 0.03, KT + 0.001, KZ0 + 0.03], [KX1 - 0.03, KT + 0.001, KZ0 + 0.03]], 'faint'); // prettier-ignore
      },
      { union: true },
    );
    k.object('controller', () => {
      k.box(0.16, CT, -0.1, 0.23, CT + 0.025, 0.06);
      for (const z of [-0.12, 0.08]) k.cyl(0.195, CT, z, 0.035, 0.025);
      k.circle([0.195, CT + 0.026, -0.12], 0.018, 'y', 'soft', 12);
      for (const [x, z] of [[0.18, 0.07], [0.21, 0.09]] as const) k.circle([x, CT + 0.026, z], 0.008, 'y', 'soft', 8); // prettier-ignore
    });
    k.moving('card', [SX, SY0, (SZ0 + SZ1) / 2], () => {
      const tier = toneOf(o, 'card');
      k.box(0.004, 0.003, -0.017, 0.1, 0.022, 0.017, { tier });
      k.rect('x', 0.101, 0.007, -0.012, 0.018, 0.012, tier);
    });
  },
});
