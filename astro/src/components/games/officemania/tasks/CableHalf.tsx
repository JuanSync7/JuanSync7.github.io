import { CABLE_SHEET, cableLines } from '../../../../figures/kit/office/cables';
import { HOOK as H } from '../../../../lib/games/officemania/web/src/hooks';

interface Props {
  left: string[];
  right: string[];
  /** The row on the right that the cable from each row on the left runs to, counted from 1. */
  to: number[];
  /** Which way the half is torn: its cables leave at the right edge, or arrive at the left one. */
  torn: 'leaves' | 'arrives';
  words: string;
}

/** One half of the cables: a name a row down each side, and the cables drawn between them. The dashed
 *  edge is the torn one, where the other phone sits. */
export default function CableHalf({ left, right, to, torn, words }: Props) {
  const rows = Math.max(left.length, right.length);
  const facts = torn === 'leaves' ? { 'data-om': H.cable_rows, 'data-rows': JSON.stringify(to) } : { 'data-om': H.cable_ends, 'data-ends': JSON.stringify(to) };
  const names = (side: string[]) => (
    <ul>
      {side.map((name) => (
        <li key={name}>{name}</li>
      ))}
    </ul>
  );
  return (
    <div className="om-cables" role="img" aria-label={words} data-torn={torn} {...facts}>
      {names(left)}
      <svg viewBox={`0 0 ${CABLE_SHEET.width} ${rows * CABLE_SHEET.row}`} preserveAspectRatio="none" aria-hidden="true">
        {cableLines(to).map((d, i) => (
          <path key={i} d={d} />
        ))}
      </svg>
      {names(right)}
    </div>
  );
}
