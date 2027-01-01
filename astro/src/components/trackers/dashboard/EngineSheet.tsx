import LinkChips from './LinkChips';
import ListSect from './ListSect';
import ProsAndCons from './ProsAndCons';
import Sect from './Sect';
import Sheet from './Sheet';
import type { Engine } from './schema';

/** Everything the tracker holds on one inference engine. */
export default function EngineSheet({ engine, onClose }: { engine: Engine; onClose: () => void }) {
  return (
    <Sheet title={engine.name} onClose={onClose}>
      <span className={`cat ${engine.tier}`}>{engine.category}</span>
      <div className="tl">{engine.tagline}</div>
      <div className="ver">
        <span>
          Latest <b>{engine.latestVersion}</b>
        </span>
        <span>Released {engine.releaseDate}</span>
        <span>{engine.license}</span>
        <span>{engine.maintainer}</span>
      </div>
      <Sect title="Performance">
        <div className="perf">{engine.perfNote}</div>
      </Sect>
      <Sect title="Hardware">
        <div className="chips">
          {engine.hardware.map((h, i) => (
            <span key={i}>{h}</span>
          ))}
        </div>
      </Sect>
      <ListSect title="Key features" items={engine.keyFeatures} />
      <ProsAndCons strengths={engine.strengths} tradeoffs={engine.tradeoffs} />
      <ListSect title="Best use cases" items={engine.bestUseCases} />
      <ListSect title="Recent updates" items={engine.recent} />
      <LinkChips
        links={[
          { label: 'Repository', url: engine.links.repo },
          { label: 'Docs', url: engine.links.docs },
        ]}
      />
    </Sheet>
  );
}
