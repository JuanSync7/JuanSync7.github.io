import FactGrid from './FactGrid';
import LinkChips from './LinkChips';
import ListSect from './ListSect';
import ProsAndCons from './ProsAndCons';
import Sect from './Sect';
import Sheet from './Sheet';
import StatusBadge from './StatusBadge';
import type { Chip } from './schema';

/** Everything the tracker holds on one chip or architecture. */
export default function ChipSheet({ chip, onClose }: { chip: Chip; onClose: () => void }) {
  return (
    <Sheet title={chip.name} onClose={onClose}>
      <div className="sheet-tags">
        <span className={`cat ${chip.tier}`}>{chip.category}</span>
        <StatusBadge status={chip.status} />
        <span className="rdate">{chip.process}</span>
      </div>
      <div className="tl">{chip.tagline}</div>
      <div className="metric-line">{chip.metric}</div>
      <Sect title="Performance overview">
        <div className="perf">{chip.perfNote}</div>
      </Sect>
      <FactGrid title="Key specs" facts={chip.facts} />
      <ListSect title="Key innovations" items={chip.keyInnovations} />
      <ProsAndCons strengths={chip.strengths} tradeoffs={chip.tradeoffs} />
      <ListSect title="Best use cases" items={chip.bestUseCases} />
      <ListSect title="Recent updates" items={chip.recent} />
      <LinkChips links={[chip.links.primary, chip.links.secondary]} />
    </Sheet>
  );
}
