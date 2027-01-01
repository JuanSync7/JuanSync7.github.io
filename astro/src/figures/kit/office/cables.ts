/** The sheet Officemania's cables are drawn on: `width` across, and a row every `row` down. */
export const CABLE_SHEET = { width: 100, row: 10 } as const;

/** The cables of one half, as lines on that sheet: the cable from row `i` on the left runs straight to
 *  the row `to[i]` (counted from 1) on the right. */
export function cableLines(to: readonly number[]): string[] {
  const y = (n: number): number => n * CABLE_SHEET.row + CABLE_SHEET.row / 2;
  return to.map((row, i) => `M0 ${y(i)}L${CABLE_SHEET.width} ${y(row - 1)}`);
}
