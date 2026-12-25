import OfficeEnding from './OfficeEnding';
import OfficeLobby from './OfficeLobby';
import OfficeYear from './OfficeYear';
import type { OfficeProps } from './office-props';

/** The office screen: the one screen the whole room reads. It shows the office's view and holds the host's controls. */
export default function Office(p: OfficeProps) {
  const { view } = p;
  return (
    <div className="om-office">
      <header className="om-office-head">
        <h2>{view.company}</h2>
        {p.joinUrl && <span className="om-code">{p.code}</span>}
      </header>
      {view.phase === 'lobby' ? <OfficeLobby {...p} /> : view.phase === 'ended' ? <OfficeEnding view={view} onNew={p.onNew} onAgain={() => p.host.again()} /> : <OfficeYear view={view} />}
      {view.phase !== 'lobby' && (
        <section className="om-panel">
          <h3 className="om-kicker">// desks</h3>
          <ul className="om-desks">
            {view.desks.map((d) => (
              <li key={d.desk} data-away={!d.connected || undefined}>
                <span className="om-desk-no">Desk {d.desk}</span> {d.first} {d.last}
                {d.connected ? '' : ' (away)'}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
