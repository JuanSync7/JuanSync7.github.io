/** A tab key: one of a tracker's tiers, or every entry. */
export type Filter<Tier extends string> = Tier | 'all';

interface Props<Tier extends string> {
  filters: readonly (readonly [Filter<Tier>, string])[];
  active: Filter<Tier>;
  onPick: (key: Filter<Tier>) => void;
  /** Entries per tier, shown beside a tier's label when given. */
  counts?: Partial<Record<Tier, number>>;
}

/** The tabs that filter a tracker's cards by tier. */
export default function FilterTabs<Tier extends string>({ filters, active, onPick, counts }: Props<Tier>) {
  return (
    <nav className="tabs reveal" aria-label="Filter by tier">
      {filters.map(([key, label]) => {
        const n = key === 'all' ? undefined : counts?.[key];
        return (
          <button
            key={key}
            className={'tab' + (active === key ? ' active' : '')}
            aria-pressed={active === key}
            onClick={() => onPick(key)}
            type="button"
          >
            {label}
            {n ? ` (${n})` : ''}
          </button>
        );
      })}
    </nav>
  );
}
