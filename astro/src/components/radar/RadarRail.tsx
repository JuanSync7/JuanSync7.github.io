import { useEffect, useState, type SyntheticEvent } from 'react';
import { RADAR_VERDICTS, isRadarVerdict } from '../../data/radar';
import { RADAR_RAIL, RADAR_VERDICT_LABEL } from './copy';
import { NO_FILTERS, activeFilters, type RadarFacets } from './filter';
import { useWide } from './hooks';
import { setRadarRail, type RadarPrefs } from './prefs';
import RadarChecks from './RadarChecks';
import RadarSettings from './RadarSettings';
import { monthLong } from './rows';
import type { RadarFilters, RadarLabels } from './types';
import './radar-rail.css';

/** The token that holds the width from which the rail stands beside the list. */
const WIDE = '--pp-radar-wide';

interface Props {
  filters: RadarFilters;
  onChange: (next: RadarFilters) => void;
  facets: RadarFacets;
  labels: RadarLabels;
  /** "12 of 18 shown". */
  status: string;
  prefs: RadarPrefs;
}

const toggled = <T,>(list: readonly T[], item: T, on: boolean): T[] => (on ? [...list.filter((x) => x !== item), item] : list.filter((x) => x !== item));

/** The filter rail. One <details>: on a wide window it stands at the right of the list and its summary
 *  minimises it to a slim tab, a choice kept in this browser; on a narrow one it is a bar above the list
 *  that opens. It is hidden until script runs, because without script it could filter nothing. */
export default function RadarRail({ filters, onChange, facets, labels, status, prefs }: Props) {
  const [ready, setReady] = useState(false);
  const [narrowOpen, setNarrowOpen] = useState(false);
  const wide = useWide(WIDE);
  useEffect(() => setReady(true), []);
  const open = wide ? prefs.rail === 'open' : narrowOpen;
  const active = activeFilters(filters);
  const set = (patch: Partial<RadarFilters>): void => onChange({ ...filters, ...patch });
  const onToggle = (event: SyntheticEvent<HTMLDetailsElement>): void => {
    const now = event.currentTarget.open;
    if (now === open) return;
    if (wide) setRadarRail(now ? 'open' : 'min');
    else setNarrowOpen(now);
  };

  return (
    <details className="radar-rail" data-radar-filters open={open} hidden={!ready} onToggle={onToggle}>
      <summary>
        <span className="radar-rail-name">{RADAR_RAIL.title}</span>
        <span className="radar-rail-status" data-radar-status role="status" aria-live="polite">
          {status}
        </span>
        <span className="radar-rail-min">{RADAR_RAIL.minimise}</span>
      </summary>
      <form className="radar-form" aria-label="Filter the radar" onSubmit={(event) => event.preventDefault()}>
        <label className="radar-field">
          {RADAR_RAIL.search}
          <input type="search" name="text" value={filters.text} placeholder={RADAR_RAIL.searchHint} autoComplete="off" onChange={(event) => set({ text: event.currentTarget.value })} />
        </label>
        <label className="radar-field">
          {RADAR_RAIL.month}
          <select name="month" value={filters.month} onChange={(event) => set({ month: event.currentTarget.value })}>
            <option value="">{RADAR_RAIL.allMonths}</option>
            {facets.months.map((month) => (
              <option key={month.id} value={month.id}>
                {monthLong(month.id)} ({month.count})
              </option>
            ))}
          </select>
        </label>
        <label className="radar-field">
          {RADAR_RAIL.category}
          <select name="category" value={filters.category} onChange={(event) => set({ category: event.currentTarget.value })}>
            <option value="">{RADAR_RAIL.allCategories}</option>
            {facets.categories.map((category) => (
              <option key={category.id} value={category.id}>
                {labels.categories[category.id] ?? category.id} ({category.count})
              </option>
            ))}
          </select>
        </label>
        <details className="radar-tags-pick">
          <summary>
            {RADAR_RAIL.tags}
            {filters.tags.length ? ` (${filters.tags.length})` : ''}
          </summary>
          <p className="radar-help">{RADAR_RAIL.tagsHelp}</p>
          <RadarChecks
            legend={RADAR_RAIL.tags}
            name="tag"
            options={facets.tags.map((tag) => ({ id: tag.id, label: labels.tags[tag.id] ?? tag.id, count: tag.count, checked: filters.tags.includes(tag.id) }))}
            onToggle={(id, on) => set({ tags: toggled(filters.tags, id, on) })}
          />
        </details>
        <RadarChecks
          legend={RADAR_RAIL.kind}
          name="kind"
          options={[
            { id: 'articles', label: RADAR_RAIL.articles, checked: filters.articles },
            { id: 'reports', label: RADAR_RAIL.reports, checked: filters.reports },
          ]}
          onToggle={(id, on) => set(id === 'articles' ? { articles: on } : { reports: on })}
        />
        <RadarChecks
          legend={RADAR_RAIL.verdict}
          name="verdict"
          options={RADAR_VERDICTS.map((verdict) => ({ id: verdict, label: RADAR_VERDICT_LABEL[verdict], count: facets.verdicts[verdict], checked: filters.verdicts.includes(verdict) }))}
          onToggle={(id, on) => {
            if (isRadarVerdict(id)) set({ verdicts: toggled(filters.verdicts, id, on) });
          }}
        />
        <button type="button" className="radar-reset" data-radar-reset disabled={active === 0} onClick={() => onChange(NO_FILTERS)}>
          {RADAR_RAIL.reset}
          {active ? ` (${active})` : ''}
        </button>
        <RadarSettings prefs={prefs} />
      </form>
    </details>
  );
}
