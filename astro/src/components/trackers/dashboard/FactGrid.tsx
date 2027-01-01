import Sect from './Sect';
import type { Fact } from './schema';

/** The key and value grid of a sheet. */
export default function FactGrid({ title, facts }: { title: string; facts: Fact[] }) {
  return (
    <Sect title={title}>
      <div className="facts">
        {facts.map((f, i) => (
          <div className="fact" key={i}>
            <div className="fk">{f.k}</div>
            <div className="fv">{f.v}</div>
          </div>
        ))}
      </div>
    </Sect>
  );
}
