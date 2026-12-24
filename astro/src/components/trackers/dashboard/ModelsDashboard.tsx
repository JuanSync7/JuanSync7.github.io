import { useState } from 'react';
import FilterTabs, { type Filter } from './FilterTabs';
import ModelSheet from './ModelSheet';
import Pipeline from './Pipeline';
import SectionHead from './SectionHead';
import StatBar from './StatBar';
import UseCases from './UseCases';
import VersionRow from './VersionRow';
import Watchlist from './Watchlist';
import type { ModelsData } from './schema';

type Tier = ModelsData['models'][number]['tier'];
const FILTERS: readonly (readonly [Filter<Tier>, string])[] = [
  ['all', 'All'],
  ['proprietary', 'Frontier · Closed'],
  ['open', 'Frontier · Open'],
  ['small', 'Small & On-device'],
  ['agentic', 'Agentic Frameworks'],
  ['encoder', 'Classifiers & Encoders'],
];

/** The frontier-models tracker: cards by tier, the comparison, the guide, the pipeline and the watchlist. */
export default function ModelsDashboard({ data }: { data: ModelsData }) {
  const [active, setActive] = useState<Filter<Tier>>('all');
  const [openId, setOpenId] = useState<string | null>(null);

  const { models, usecases, watchlist, pipeline } = data;
  const frontier = models.filter((m) => m.tier === 'proprietary' || m.tier === 'open').length;
  const shown = models.filter((m) => active === 'all' || m.tier === active);
  const open = models.find((m) => m.id === openId);

  return (
    <>
      <StatBar
        stats={[
          { value: models.length, label: 'Models & tools tracked' },
          { value: frontier, label: 'Frontier models' },
          { value: '61.4', label: 'Top intel index (Opus 4.8)' },
          { value: '80.6%', label: 'Top open SWE-bench (DeepSeek V4)' },
        ]}
      />
      <FilterTabs filters={FILTERS} active={active} onPick={setActive} />

      <div className="grid">
        {shown.map((m) => (
          <button key={m.id} className="card" type="button" onClick={() => setOpenId(m.id)}>
            <h3>{m.name}</h3>
            <span className={`cat ${m.tier}`}>{m.category}</span>
            <div className="tl">{m.tagline}</div>
            {m.metric && <div className="metric">{m.metric}</div>}
            <VersionRow items={[['Latest', m.latestVersion], ['Released', m.releaseDate], ['License', m.license]]} />
            <div className="more">
              View details <span className="arr">→</span>
            </div>
          </button>
        ))}
      </div>

      <SectionHead
        title="Comparison &"
        em="trade-offs"
        sub="Side-by-side at a glance. Click any card above for full detail. Use the tabs to filter by category."
      />
      <div className="tablewrap">
        <table>
          <thead>
            <tr>
              <th>Model / tool</th>
              <th>Category</th>
              <th>Latest</th>
              <th>License</th>
              <th>Headline</th>
              <th>Best for</th>
              <th>Watch-out</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((m) => (
              <tr key={m.id}>
                <td>
                  <b>{m.name}</b>
                  <br />
                  <span className="rdate">{m.maintainer}</span>
                </td>
                <td>{m.category}</td>
                <td>
                  {m.latestVersion}
                  <br />
                  <span className="rdate">{m.releaseDate}</span>
                </td>
                <td>{m.license}</td>
                <td>{m.metric}</td>
                <td>{m.bestUseCases[0]}</td>
                <td>{m.tradeoffs[0]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <UseCases noun="model" sub="Quick decision guide by scenario." usecases={usecases} />
      <Pipeline
        sub="What the labs have announced, are rolling out, or are rumored to ship next. Treat rumored items with caution."
        items={pipeline}
      />
      <Watchlist
        sub="Emerging models & tools being tracked but not yet promoted to a full card — pending proven significance."
        items={watchlist}
      />

      {open && <ModelSheet model={open} onClose={() => setOpenId(null)} />}
    </>
  );
}
