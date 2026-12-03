import type { CSSProperties } from 'react';
import { radarHref, type RadarPieceMeta } from '../../data/radar';
import { RADAR_KIND_LABEL, keptLine, reachedLine } from './copy';
import type { RadarRow } from './types';

interface LaneStyle extends CSSProperties {
  '--radar-lane': number;
}

interface Props {
  piece: RadarPieceMeta;
  /** The day the piece belongs to: a search report shows the day's search in numbers. */
  row: RadarRow;
  /** Which lane of the graph its branch runs in: 1 is next to the trunk. */
  lane: number;
}

/** A piece on a side branch of its day: the search report, or a further article. One compact row, no
 *  figure. Its dot on the branch line is drawn from here (radar.css), so it sits at this row's height
 *  whatever the card above it needs. */
export default function RadarBranch({ piece, row, lane }: Props) {
  const style: LaneStyle = { '--radar-lane': lane };
  const facts = piece.kind === 'search' ? [reachedLine(row.search), keptLine(row.search)] : [piece.verdict && `verdict · ${piece.verdict}`, piece.repo];
  const note = [RADAR_KIND_LABEL[piece.kind], ...facts].filter(Boolean).join(' · ');
  return (
    <li className="radar-branch" data-radar-card={piece.kind} style={style}>
      <a className="radar-branch-link" href={radarHref(piece.id)}>
        <span className="radar-branch-title">{piece.title}</span>
        <span className="radar-branch-note">{note}</span>
      </a>
    </li>
  );
}
