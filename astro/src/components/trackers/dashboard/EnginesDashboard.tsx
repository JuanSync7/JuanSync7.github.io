import { useState } from 'react';
import EngineSheet from './EngineSheet';
import FilterTabs, { type Filter } from './FilterTabs';
import SectionHead from './SectionHead';
import StatBar from './StatBar';
import UseCases from './UseCases';
import VersionRow from './VersionRow';
import Watchlist from './Watchlist';
import type { EnginesData } from './schema';

type Tier = EnginesData['engines'][number]['tier'];
const FILTERS: readonly (readonly [Filter<Tier>, string])[] = [
  ['all', 'All'],
  ['server', 'Server / Production'],
  ['local', 'Local / Edge'],
  ['legacy', 'Legacy'],
];
/** How many hardware targets the comparison table names before it trails off. */
const HARDWARE_SHOWN = 3;

/** The inference-engine tracker: cards by tier, the comparison, the guide and the watchlist. */
export default function EnginesDashboard({ data }: { data: EnginesData }) {
  const [active, setActive] = useState<Filter<Tier>>('all');
  const [openId, setOpenId] = useState<string | null>(null);

  const { engines, usecases, watchlist } = data;
  const inTier = (tier: Tier) => engines.filter((e) => e.tier === tier).length;
  const shown = engines.filter((e) => active === 'all' || e.tier === active);
  const open = engines.find((e) => e.id === openId);

  return (
    <>
      <StatBar
        stats={[
          { value: engines.length, label: 'Engines tracked' },
          { value: inTier('server'), label: 'Production / server' },
          { value: inTier('local'), label: 'Local / edge' },
          { value: '~16.2k', label: 'Top tok/s (H100, SGLang)' },
        ]}
      />
      <FilterTabs filters={FILTERS} active={active} onPick={setActive} />

      <div className="grid">
        {shown.map((e) => (
          <button key={e.id} className="card" type="button" onClick={() => setOpenId(e.id)}>
            <h3>{e.name}</h3>
            <span className={`cat ${e.tier}`}>{e.category}</span>
            <div className="tl">{e.tagline}</div>
            <VersionRow items={[['Version', e.latestVersion], ['Released', e.releaseDate], ['License', e.license]]} />
            <div className="more">
              View details <span className="arr">→</span>
            </div>
          </button>
        ))}
      </div>

      <SectionHead title="Comparison &" em="trade-offs" sub="Side-by-side at a glance. Click any engine card above for full detail." />
      <div className="tablewrap">
        <table>
          <thead>
            <tr>
              <th>Engine</th>
              <th>Tier</th>
              <th>Latest</th>
              <th>License</th>
              <th>Hardware</th>
            </tr>
          </thead>
          <tbody>
            {engines.map((e) => (
              <tr key={e.id}>
                <td>
                  <b>{e.name}</b>
                </td>
                <td>{e.category}</td>
                <td>
                  {e.latestVersion}
                  <br />
                  <span className="rdate">{e.releaseDate}</span>
                </td>
                <td>{e.license}</td>
                <td>
                  {e.hardware.slice(0, HARDWARE_SHOWN).join(', ')}
                  {e.hardware.length > HARDWARE_SHOWN ? '…' : ''}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <UseCases sub="Quick decision guide by scenario." usecases={usecases} />
      <Watchlist
        sub="Emerging engines being tracked but not yet promoted to the main list — pending proven significance."
        items={watchlist}
      />

      {open && <EngineSheet engine={open} onClose={() => setOpenId(null)} />}
    </>
  );
}
