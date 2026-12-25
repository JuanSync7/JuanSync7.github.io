import { HEAD, deskLine } from '../../../lib/games/officemania/web/src/words/office';
import { HOOK } from './hooks';
import OfficeEnding from './OfficeEnding';
import OfficeLobby from './OfficeLobby';
import OfficeYear from './OfficeYear';
import type { OfficeProps } from './office-props';
import { cut } from './words';

/** The office screen: the one screen the whole room reads. It shows the office's view and holds the host's controls. */
export default function Office(p: OfficeProps) {
  const { view } = p;
  return (
    <div className="om-office" data-om={HOOK.office}>
      <header className="om-office-head">
        <h2>{view.company}</h2>
        {p.joinUrl && <span className="om-code">{p.code}</span>}
      </header>
      {view.phase === 'lobby' ? <OfficeLobby {...p} /> : view.phase === 'ended' ? <OfficeEnding view={view} onNew={p.onNew} onAgain={() => p.host.again()} /> : <OfficeYear view={view} />}
      {view.phase !== 'lobby' && (
        <section className="om-panel">
          <h3 className="om-kicker">{HEAD.desks}</h3>
          <ul className="om-desks">
            {view.desks.map((d) => {
              const [desk, who] = cut(deskLine(d.desk, d.first, d.last, d.connected));
              return (
                <li key={d.desk} data-om={HOOK.desk} data-away={!d.connected || undefined}>
                  <span className="om-desk-no">{desk}</span> {who}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
