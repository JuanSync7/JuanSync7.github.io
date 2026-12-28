import { pathOf, type Mark, type Pt } from '../cards/geometry';

/** The pieces Officemania's rulebook drawings are made of, on the rulebook's sheet (100 wide, 56
 *  tall): a phone with the jobs in its tray, the office screen on its stand, the CEO meter and a
 *  cross for a missed quarter. Words are not drawn: each drawing lists them as labels. */

const r1 = (n: number): number => Math.round(n * 10) / 10;

/** A box with rounded corners, as a closed outline. */
function box(x: number, y: number, w: number, h: number, r: number): string {
  const [x2, y2] = [x + w, y + h];
  return `M${r1(x + r)} ${r1(y)}H${r1(x2 - r)}Q${r1(x2)} ${r1(y)} ${r1(x2)} ${r1(y + r)}V${r1(y2 - r)}Q${r1(x2)} ${r1(y2)} ${r1(x2 - r)} ${r1(y2)}H${r1(x + r)}Q${r1(x)} ${r1(y2)} ${r1(x)} ${r1(y2 - r)}V${r1(y + r)}Q${r1(x)} ${r1(y)} ${r1(x + r)} ${r1(y)}Z`;
}

export const PHONE = { w: 15, h: 28 };
const JOB = { w: 11, h: 5, gap: 2, top: 4.5 };

/** Where job `i` of a phone standing at (cx, cy) has its middle. */
export const jobAt = (cx: number, cy: number, i: number): Pt => [
  cx,
  cy - PHONE.h / 2 + JOB.top + JOB.h / 2 + i * (JOB.h + JOB.gap),
];

/** A phone standing at (cx, cy) with `jobs` in its tray. `hot` draws its case in the signal
 *  colour (the phone a step is about); `hotJob` draws one job in it (the job a step is about). */
export function phone(cx: number, cy: number, jobs = 3, hot = false, hotJob = -1): Mark[] {
  const [x, y] = [cx - PHONE.w / 2, cy - PHONE.h / 2];
  const marks: Mark[] = [{ d: box(x, y, PHONE.w, PHONE.h, 2), role: 'panel', accent: hot && hotJob < 0 }];
  for (let i = 0; i < jobs; i++) {
    const [, jy] = jobAt(cx, cy, i);
    marks.push({
      d: box(cx - JOB.w / 2, jy - JOB.h / 2, JOB.w, JOB.h, 0.8),
      role: i === hotJob ? 'panel' : 'line',
      accent: i === hotJob,
    });
  }
  return marks;
}

/** The office screen, its middle at (cx, cy), on a stand that reaches down to `floor`. */
export function screen(cx: number, cy: number, w: number, h: number, floor: number): Mark[] {
  return [
    { d: box(cx - w / 2, cy - h / 2, w, h, 1.5), role: 'panel' },
    {
      d: pathOf(
        [
          [cx, cy + h / 2],
          [cx, floor],
        ],
        false,
      ),
      role: 'frame',
    },
    {
      d: pathOf(
        [
          [cx - w / 6, floor],
          [cx + w / 6, floor],
        ],
        false,
      ),
      role: 'frame',
    },
  ];
}

/** The CEO meter from (x, y), `w` wide: filled to `fill` (0 to 1), with the target's mark at `target`. */
export function meter(x: number, y: number, w: number, fill: number, target: number): Mark[] {
  const h = 4;
  return [
    { d: box(x, y, w, h, 1), role: 'line' },
    { d: box(x, y, w * fill, h, 1), role: 'solid', accent: true },
    {
      d: pathOf(
        [
          [x + w * target, y - 2],
          [x + w * target, y + h + 2],
        ],
        false,
      ),
      role: 'frame',
      accent: true,
    },
  ];
}

/** A cross for a missed quarter, its middle at (cx, cy). */
export function cross(cx: number, cy: number, r: number): Mark[] {
  return [
    {
      d: pathOf(
        [
          [cx - r, cy - r],
          [cx + r, cy + r],
        ],
        false,
      ),
      role: 'frame',
      accent: true,
    },
    {
      d: pathOf(
        [
          [cx - r, cy + r],
          [cx + r, cy - r],
        ],
        false,
      ),
      role: 'frame',
      accent: true,
    },
  ];
}
