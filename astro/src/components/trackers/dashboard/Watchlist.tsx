import SectionHead from './SectionHead';
import type { WatchItem } from './schema';

/** What is being followed but has no card yet. */
export default function Watchlist({ sub, items }: { sub: string; items: WatchItem[] }) {
  return (
    <>
      <SectionHead title="On the" em="watchlist" sub={sub} />
      <div className="uc">
        {items.map((w, i) => (
          <div className="uccard" key={i}>
            <div className="q">
              {w.name}{' '}
              <a className="watch-link" href={w.link} target="_blank" rel="noreferrer" aria-label={`${w.name} (opens in a new tab)`}>
                <span className="arr">↗</span>
              </a>
            </div>
            <div className="a">{w.note}</div>
            <div className="a why">
              <b>Why watch:</b> {w.why}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
