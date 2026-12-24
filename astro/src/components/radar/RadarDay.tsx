import type { CSSProperties } from 'react';
import RadarBranch from './RadarBranch';
import RadarCard from './RadarCard';
import { dayLong, dayShort } from './rows';
import type { RadarLabels, RadarShown } from './types';

interface DayStyle extends CSSProperties {
  '--radar-lanes': number;
}

interface ForkStyle extends CSSProperties {
  '--radar-lane': number;
  '--radar-inner': number;
}

interface Props {
  shown: RadarShown;
  /** The newest day of the radar: its dot carries the signal. */
  head: boolean;
  labels: RadarLabels;
  figure: 'live' | 'still' | 'none';
}

/** One day of the timeline: the date, the trunk with the day's dot, and the day's cards. The article is
 *  the card on the trunk. Each other piece is a branch: its line leaves the trunk at the foot of the day
 *  (earlier in time), runs up its own lane past its dot and card, and joins the trunk again at the day's
 *  dot, because the search feeds the article. The lines are boxes with three borders, so they follow the
 *  day's height with no measuring; a day with more branches gets a lane for each, the later ones outside. */
export default function RadarDay({ shown, head, labels, figure }: Props) {
  const { row, main, branches } = shown;
  const lanes = Math.max(1, branches.length);
  const style: DayStyle = { '--radar-lanes': lanes };
  const list = branches.length ? (
    <ul className="radar-branches">
      {branches.map((piece, at) => (
        <RadarBranch key={piece.id} piece={piece} row={row} lane={at + 1} />
      ))}
    </ul>
  ) : null;
  return (
    <li className="radar-day" data-radar-day={row.day} data-radar-head={head || undefined} style={style}>
      <time className="radar-date" dateTime={row.day} title={dayLong(row.day)}>
        <span>{dayShort(row.day)}</span>
        <span className="radar-year">{row.day.slice(0, 4)}</span>
      </time>
      <span className="radar-graph" aria-hidden="true">
        {branches.map((piece, at) => {
          const fork: ForkStyle = { '--radar-lane': at + 1, '--radar-inner': branches.length - 1 - at };
          return <span key={piece.id} className="radar-fork" style={fork} />;
        })}
        <span className="radar-dot" />
      </span>
      {main ? (
        <RadarCard piece={row.main} labels={labels} figure={figure}>
          {list}
        </RadarCard>
      ) : (
        <div className="radar-card radar-card-bare">{list}</div>
      )}
    </li>
  );
}
