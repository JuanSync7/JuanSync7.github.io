import Sect from './Sect';
import type { LabelledLink } from './schema';

/** A sheet's outbound links. */
export default function LinkChips({ links }: { links: LabelledLink[] }) {
  return (
    <Sect title="Links">
      <div className="chips">
        {links.map((l) => (
          <span key={l.label}>
            <a href={l.url} target="_blank" rel="noreferrer">
              {l.label} <span className="arr">↗</span>
            </a>
          </span>
        ))}
      </div>
    </Sect>
  );
}
