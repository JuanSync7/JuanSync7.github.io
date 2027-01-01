import FactGrid from './FactGrid';
import LinkChips from './LinkChips';
import ListSect from './ListSect';
import ProsAndCons from './ProsAndCons';
import Sect from './Sect';
import Sheet from './Sheet';
import VersionRow from './VersionRow';
import type { Model } from './schema';

/** Everything the tracker holds on one model or tool. */
export default function ModelSheet({ model, onClose }: { model: Model; onClose: () => void }) {
  return (
    <Sheet title={model.name} onClose={onClose}>
      <span className={`cat ${model.tier}`}>{model.category}</span>
      <div className="tl">{model.tagline}</div>
      <VersionRow
        items={[
          ['Latest', model.latestVersion],
          ['Released', model.releaseDate],
          ['License', model.license],
          ['Maintainer', model.maintainer],
        ]}
      />
      <Sect title="Headline / performance">
        <div className="perf">{model.perfNote}</div>
      </Sect>
      <FactGrid title="Key facts" facts={model.facts} />
      <ListSect title="Key features" items={model.keyFeatures} />
      <ProsAndCons strengths={model.strengths} tradeoffs={model.tradeoffs} />
      <ListSect title="Best use cases" items={model.bestUseCases} />
      <ListSect title="Recent updates" items={model.recent} />
      {model.pipeline.length > 0 && <ListSect title="In the pipeline" items={model.pipeline} className="pipe" />}
      <LinkChips links={[model.links.primary, model.links.secondary]} />
    </Sheet>
  );
}
