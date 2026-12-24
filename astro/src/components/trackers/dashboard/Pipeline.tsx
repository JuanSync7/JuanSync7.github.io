import SectionHead from './SectionHead';
import type { PlannedItem } from './schema';

/** What is announced or rumoured, not yet shipped. */
export default function Pipeline({ sub, items }: { sub: string; items: PlannedItem[] }) {
  return (
    <>
      <SectionHead title="In the" em="pipeline" sub={sub} />
      <div className="pipeline">
        {items.map((p, i) => (
          <div className="pipecard" key={i}>
            <div className="pq">
              {p.name} <span className="ptag">{p.tag}</span>
            </div>
            <div className="pa">{p.note}</div>
          </div>
        ))}
      </div>
    </>
  );
}
