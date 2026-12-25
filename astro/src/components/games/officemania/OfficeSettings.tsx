import { useState } from 'react';
import { CONFIG, DIFFICULTIES, LENGTHS, NAME_LISTS } from '../../../lib/games/officemania/src/engine/config';
import { PATTERNS } from '../../../lib/games/officemania/src/engine/types';
import type { OfficeView } from '../../../lib/games/officemania/src/engine/views';
import type { HostSession } from '../../../lib/games/officemania/src/room/host_session';
import * as W from '../../../lib/games/officemania/web/src/words/office';
import Choice from './Choice';

interface Props {
  view: OfficeView;
  host: HostSession;
  /** Told what the office refused, or null when the change was made. */
  said: (why: string | null) => void;
}

/** What the host sets before the office opens. Every change goes to the host session, which checks it. */
export default function OfficeSettings({ view, host, said }: Props) {
  const [pace, setPace] = useState<string>(CONFIG.bots.default_pace);
  const [topic, setTopic] = useState('');
  const s = view.settings;
  const set = (change: Record<string, unknown>): void => said(host.settings(change));
  return (
    <section className="om-panel">
      <h3 className="om-kicker">{W.HEAD.settings}</h3>
      <div className="om-settings">
        <Choice label={W.LABEL.minutes} value={s.length} options={LENGTHS} set={(v) => set({ length: v })} />
        <Choice label={W.LABEL.difficulty} value={s.difficulty} options={DIFFICULTIES} set={(v) => set({ difficulty: v })} />
        <Choice label={W.LABEL.where} value={s.place} options={W.PLACES} set={(v) => set({ place: v })} />
        <Choice label={W.LABEL.names} value={s.names} options={NAME_LISTS} set={(v) => set({ names: v })} />
        <Choice
          label={W.LABEL.bots_work}
          value={pace}
          options={Object.keys(CONFIG.bots.pace)}
          set={(v) => {
            setPace(v);
            said(host.pace(v));
          }}
        />
      </div>
      <div className="om-checks">
        <label>
          <input type="checkbox" checked={s.selfish} onChange={(e) => set({ selfish: e.target.checked })} /> {W.LABEL.selfish}
        </label>
        <label>
          <input type="checkbox" checked={s.first_day} onChange={(e) => set({ first_day: e.target.checked })} /> {W.LABEL.first_day}
        </label>
        <label>
          <input type="checkbox" checked={s.icebreaker} onChange={(e) => set({ icebreaker: e.target.checked })} /> {W.LABEL.icebreaker}
        </label>
      </div>
      <fieldset className="om-set">
        <legend>{W.LABEL.kinds}</legend>
        <div className="om-checks">
          {PATTERNS.filter((p) => p !== 'selfish').map((p) => (
            <label key={p}>
              <input type="checkbox" checked={s.patterns.includes(p)} onChange={(e) => set({ patterns: e.target.checked ? [...s.patterns, p] : s.patterns.filter((x) => x !== p) })} />{' '}
              {W.KIND[p]}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="om-set">
        <legend>{W.LABEL.topics}</legend>
        <ul className="om-topics">
          {s.topics.map((t) => (
            <li key={t}>
              <span>{t}</span>
              <button type="button" className="om-link" disabled={s.topics.length === 1} onClick={() => set({ topics: s.topics.filter((x) => x !== t) })}>
                {W.BUTTON.remove}
              </button>
            </li>
          ))}
        </ul>
        <form
          className="om-row"
          onSubmit={(e) => {
            e.preventDefault();
            if (topic.trim()) set({ topics: [...s.topics, topic.trim()] });
            setTopic('');
          }}
        >
          <input className="om-input" aria-label={W.LABEL.new_topic} placeholder={W.LABEL.topic_example} value={topic} maxLength={CONFIG.icebreaker.topic_length} onChange={(e) => setTopic(e.target.value)} />
          <button type="submit" className="om-key" disabled={s.topics.length >= CONFIG.icebreaker.max_topics}>
            {W.BUTTON.add}
          </button>
        </form>
      </fieldset>
    </section>
  );
}
