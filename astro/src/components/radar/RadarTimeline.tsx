import { useRef, useState } from 'react';
import { RADAR_LIST, RADAR_RAIL } from './copy';
import { NO_FILTERS, countShown, facets, shownRows } from './filter';
import { useMore, useRadarIndex } from './hooks';
import { radarStill, useRadarPrefs } from './prefs';
import RadarDay from './RadarDay';
import RadarRail from './RadarRail';
import { countPieces, dayLong } from './rows';
import type { RadarLabels, RadarRow } from './types';
import './radar.css';

interface Props {
  /** The newest days, drawn by the page itself so the list is there without script. */
  initial: RadarRow[];
  /** How many days the radar has: more than `initial` holds until the island has read the index. */
  days: number;
  labels: RadarLabels;
}

/** The radar's commit timeline, newest day first, with its filter rail. One island for the page.
 *  The page draws the first days; this takes over, reads the index of every day, adds older days in
 *  batches as the end of the list nears the window (the page scrolls, nothing inside it does) and
 *  filters them. A card's figure exists only near the screen (RadarFigure), so the list can be any length. */
export default function RadarTimeline({ initial, days, labels }: Props) {
  const index = useRadarIndex(initial);
  const prefs = useRadarPrefs();
  const [filters, setFilters] = useState(NO_FILTERS);
  const end = useRef<HTMLLIElement>(null);
  const loaded = index.rows !== initial;
  const matched = shownRows(index.rows, filters, labels);
  // Until the index is read, the days beyond the first page are known only by their number.
  const total = loaded ? matched.length : days;
  const drawn = useMore(end, loaded ? total : Math.min(total, initial.length), JSON.stringify(filters));
  const page = matched.slice(0, drawn);
  const older = total - page.length;
  const newest = index.rows[0]?.day;
  const oldest = index.rows[index.rows.length - 1]?.day;
  const figure = prefs.simple ? 'none' : radarStill(prefs) ? 'still' : 'live';
  // The counts are also on the block as data, so a check reads numbers, not the status sentence.
  const [shown, pieces] = [countShown(matched), countPieces(index.rows)];
  const status = `${shown} of ${pieces} shown`;

  return (
    <div className="radar-shell" data-radar data-radar-shown={shown} data-radar-pieces={pieces} data-radar-fixture={index.fixture || undefined}>
      <RadarRail filters={filters} onChange={setFilters} facets={facets(index.rows)} labels={labels} status={status} prefs={prefs} />
      <div className="radar-main">
        {index.fixture ? <p className="radar-note">{RADAR_LIST.fixture}</p> : null}
        {page.length ? (
          <ol className="radar-timeline" data-radar-timeline>
            {page.map((shown) => (
              <RadarDay key={shown.row.day} shown={shown} head={shown.row.day === newest} labels={labels} figure={figure} />
            ))}
            <li ref={end} className="radar-end" data-radar-end={older > 0 ? 'more' : 'first'}>
              <span className="radar-graph" aria-hidden="true">
                <span className="radar-dot" />
              </span>
              <span className="radar-end-label">
                {older > 0 ? `${older} ${RADAR_LIST.older}` : oldest ? `${RADAR_LIST.first} · ${dayLong(oldest)}` : RADAR_LIST.first}
              </span>
            </li>
          </ol>
        ) : (
          <p className="radar-empty" data-radar-empty>
            {RADAR_LIST.empty}
            <button type="button" onClick={() => setFilters(NO_FILTERS)}>
              {RADAR_RAIL.reset}
            </button>
          </p>
        )}
      </div>
    </div>
  );
}
