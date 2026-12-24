import { useState } from 'react';
import ChipSheet from './ChipSheet';
import FilterTabs, { type Filter } from './FilterTabs';
import Pipeline from './Pipeline';
import SectionHead from './SectionHead';
import StatBar from './StatBar';
import StatusBadge from './StatusBadge';
import UseCases from './UseCases';
import VersionRow from './VersionRow';
import Watchlist from './Watchlist';
import { memoryLine, peakCompute } from './chip-memory';
import type { ChipsData } from './schema';

type Tier = ChipsData['chips'][number]['tier'];
const FILTERS: readonly (readonly [Filter<Tier>, string])[] = [
  ['all', 'All'],
  ['gpu', 'GPUs'],
  ['wafer', 'Wafer-Scale'],
  ['dataflow', 'Dataflow / LPU'],
  ['asic', 'Inference ASICs'],
  ['riscv', 'RISC-V'],
  ['cloud', 'Cloud-Only'],
];

/** The inference-silicon tracker: cards by architecture, the comparison, the guide, the pipeline and the watchlist. */
export default function SiliconDashboard({ data }: { data: ChipsData }) {
  const [active, setActive] = useState<Filter<Tier>>('all');
  const [openId, setOpenId] = useState<string | null>(null);

  const { chips, usecases, watchlist, pipeline } = data;
  const perTier: Partial<Record<Tier, number>> = {};
  for (const c of chips) perTier[c.tier] = (perTier[c.tier] ?? 0) + 1;
  const shown = chips.filter((c) => active === 'all' || c.tier === active);
  const open = chips.find((c) => c.id === openId);

  return (
    <>
      <StatBar
        stats={[
          { value: chips.length, label: 'Chips & architectures tracked' },
          { value: chips.filter((c) => c.status === 'GA').length, label: 'Generally available today' },
          { value: 'WSE-3: 125 PFLOPS', label: 'Peak AI compute (Cerebras)' },
          { value: '$20B', label: 'Groq acquisition (NVIDIA, 2025)' },
        ]}
      />
      <FilterTabs filters={FILTERS} active={active} onPick={setActive} counts={perTier} />

      <div className="grid">
        {shown.map((c) => (
          <button key={c.id} className="card" type="button" onClick={() => setOpenId(c.id)}>
            <h3>
              {c.name}
              <StatusBadge status={c.status} />
            </h3>
            <span className={`cat ${c.tier}`}>{c.category}</span>
            <div className="tl">{c.tagline}</div>
            <div className="metric-line">{c.metric}</div>
            <VersionRow items={[['Process', c.process], ['Company', c.company]]} />
            <div className="more">
              View details <span className="arr">→</span>
            </div>
          </button>
        ))}
      </div>

      <SectionHead
        title="Architecture"
        em="comparison"
        sub="Side-by-side specs at a glance. Click any card for full detail. Use tabs to filter by architecture type."
      />
      <div className="tablewrap">
        <table>
          <thead>
            <tr>
              <th>Chip</th>
              <th>Architecture</th>
              <th>Process</th>
              <th>Memory / BW</th>
              <th>Peak Compute</th>
              <th>Status</th>
              <th>Best for</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((c) => (
              <tr key={c.id}>
                <td>
                  <b>{c.name}</b>
                  <br />
                  <span className="rdate">{c.company}</span>
                </td>
                <td>
                  <span className={`cat ${c.tier}`}>{c.category}</span>
                </td>
                <td>{c.process}</td>
                <td>{memoryLine(c)}</td>
                <td>
                  <span className="peak">{peakCompute(c)}</span>
                </td>
                <td>
                  <StatusBadge status={c.status} />
                </td>
                <td>{c.bestUseCases[0]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <UseCases noun="chip" sub="Quick decision guide by workload and requirements." usecases={usecases} />
      <Pipeline sub="Announced, rumoured, or in development. Treat unconfirmed items with caution." items={pipeline} />
      <Watchlist sub="Emerging chips and companies being tracked but not yet promoted to a full card." items={watchlist} />

      {open && <ChipSheet chip={open} onClose={() => setOpenId(null)} />}
    </>
  );
}
