// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { act } from '../actions.ts';
import { definePart, toneOf } from '../part.ts';
import type { Pen, Tier } from '../pen.ts';

/** An upright piano, its top lid lifting and a chord of three keys pressed. */

/** The case's back and front (x), half-width (z) and height; the key bed's front (x) and the keys' top. */
const [X0, X1, HZ, H] = [-0.3, 0.08, 0.74, 1.2];
const [KX, KY] = [0.3, 0.72];
/** The white keys: from z, their pitch and count; the chord's three keys (C, E and G) by index. */
const [Z0, KW, N] = [-0.611, 0.0235, 52];
const CHORD: readonly number[] = [23, 25, 27];
/** Black keys by the white key they sit after, in each octave of seven. */
const SHARP = new Set([0, 1, 3, 4, 5]);

/** One white key, index `i`, in the part's frame, its front at `front`. */
const whiteKey = (k: Pen, i: number, tier: Tier, front = KX): void =>
  k.box(X1 + 0.002, KY - 0.025, Z0 + i * KW + 0.0005, front, KY, Z0 + (i + 1) * KW - 0.0005, { tier });

export const uprightPiano = definePart({
  id: 'upright-piano',
  name: 'Upright piano',
  depicts:
    'An upright piano, 1.48 m wide, 60 cm deep and 1.2 m high: the case with its top lid, the music desk and fallboard over a keyboard of 52 white and 36 black keys, and two cheeks either side of the keys. A key gives the same note every time it is pressed, which is what lets a player improvise on it; three keys are held down as a chord',
  labels: ['piano', 'upright piano', 'instrument', 'keyboard', 'chord', 'play', 'improvise', 'the same note every time', 'deterministic', 'the tool underneath', 'software that stays', 'music'], // prettier-ignore
  category: 'machine',
  stands: 'floor',
  front: 'x',
  from: '2026-12-21-the-software-stays',
  box: () => [X0, 0, -HZ, KX, H, HZ],
  foot: () => [X0, -HZ, KX, HZ],
  movers: () => [
    { name: 'lid', pivot: [X0, H, 0], does: [act('open', 'turnZ', [0, 1.1], 'its hinge along the case’s back')], reach: [X0, H, -HZ, X1, H + 0.36, HZ], means: 'the top lid: turnZ 0 shut on the case, 1.1 propped open' }, // prettier-ignore
    { name: 'chord', pivot: [KX, KY, 0], does: [act('press', 'moveY', [-0.012, 0], 'the keys’ balance rail')], means: 'the chord, three white keys: moveY 0 at rest, −0.012 held down' }, // prettier-ignore
  ],
  hot: ['chord'],
  build(k, _p, o) {
    k.object('case', () => {
      k.box(X0, 0, -HZ, X1, H - 0.001, HZ);
      k.rect('x', X1 + 0.001, 0.08, -0.6, 0.56, 0.6, 'soft');
      k.rect('x', X1 + 0.001, 0.82, -0.5, 1.1, 0.5, 'soft');
      k.line([[X1 + 0.001, 0.9, -0.42], [X1 + 0.001, 0.9, 0.42]], 'faint'); // prettier-ignore
      // The key bed and the two cheeks either side of the keys.
      // Cut down under the chord, so the pressed keys move over a well, not on the bed's edge.
      const [w0, w1] = [Z0 + 22 * KW, Z0 + 28 * KW];
      k.box(X1, 0.6, -0.62, KX, KY - 0.025, w0);
      k.box(X1, 0.6, w0, KX, KY - 0.06, w1);
      k.box(X1, 0.6, w1, KX, KY - 0.025, 0.62);
      for (const z of [-HZ, 0.62]) k.box(X1, 0.55, z, KX, KY + 0.03, z + 0.12);
      for (const z of [-0.6, 0.6]) k.box(KX - 0.06, 0, z - 0.03, KX - 0.02, 0.6, z + 0.03);
    });
    k.object(
      'keys',
      () => {
        // The key below the chord stops short, so no edge of it lies just behind a pressed key's front.
        for (let i = 0; i < N; i++)
          if (!CHORD.includes(i)) whiteKey(k, i, 'soft', CHORD.includes(i + 1) ? KX - 0.02 : KX);
        for (let i = 0; i < N - 1; i++)
          if (SHARP.has(i % 7)) {
            const z = Z0 + (i + 1) * KW;
            k.box(X1 + 0.002, KY + 0.001, z - 0.006, X1 + 0.1, KY + 0.013, z + 0.006);
          }
      },
      { union: true },
    );
    k.moving('lid', [X0, H, 0], () => k.box(0, 0, -HZ, X1 - X0, 0.02, HZ));
    k.moving('chord', [KX, KY, 0], () => {
      for (const i of CHORD) k.at([-KX, -KY, 0], 0, () => whiteKey(k, i, toneOf(o, 'chord')));
    });
  },
});
