import { useRef, useState, type Dispatch, type KeyboardEvent } from 'react';
import type { Brief } from '../../lib/palette/export';
import type { Token } from '../../lib/palette/shades';
import type { Action, Studio } from '../../lib/palette/state';
import Adjusters from './Adjusters';
import ContrastPanel from './ContrastPanel';
import ExportPanel from './ExportPanel';
import RolePicker from './RolePicker';
import RoleStrip from './RoleStrip';
import ShadesPanel from './ShadesPanel';
import SideHead from './SideHead';
import SuggestRow from './SuggestRow';
import TypePanel from './TypePanel';
import './side-panel.css';

const TABS = [
  { id: 'colour', label: 'Colour' },
  { id: 'type', label: 'Type' },
  { id: 'contrast', label: 'Contrast' },
  { id: 'shades', label: 'Shades' },
  { id: 'export', label: 'Export' },
] as const;
type Tab = (typeof TABS)[number]['id'];

interface Props {
  s: Studio;
  dispatch: Dispatch<Action>;
  tokens: Token[];
  brief: Brief;
  whole: boolean;
  onWhole: (on: boolean) => void;
  onFull: () => void;
  open: boolean;
  onOpen: (open: boolean) => void;
}

/** Every setting of the studio in one panel at the side, so the preview keeps the page. A button
 *  at its top folds it away to give the preview the whole width. Inside: the theme and where to
 *  see it on top, then one tab at a time (colour, type, contrast, shades,
 *  export). Arrow keys move between the tabs. */
export default function SidePanel({ s, dispatch, tokens, brief, whole, onWhole, onFull, open, onOpen }: Props) {
  const [tab, setTab] = useState<Tab>('colour');
  const list = useRef<HTMLDivElement>(null);
  const roles = s.themes[s.mode];

  const onKey = (e: KeyboardEvent<HTMLDivElement>): void => {
    const at = TABS.findIndex((t) => t.id === tab);
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    const to =
      e.key === 'Home' ? 0 : e.key === 'End' ? TABS.length - 1 : step ? (at + step + TABS.length) % TABS.length : -1;
    const next = TABS[to];
    if (!next) return;
    e.preventDefault();
    setTab(next.id);
    list.current?.querySelector<HTMLButtonElement>(`#pal-tab-${next.id}`)?.focus();
  };

  return (
    <aside className="pal-side" data-closed={open ? undefined : true} aria-label="Palette settings">
      <button
        type="button"
        className="pal-side-toggle"
        aria-expanded={open}
        aria-controls="pal-side-content"
        onClick={() => onOpen(!open)}
      >
        {open ? 'hide settings ›' : '‹ settings'}
      </button>
      {/* Hidden, not removed, so the open tab and the export view are as they were when it opens again. */}
      <div className="pal-side-content" id="pal-side-content" hidden={!open}>
        <SideHead s={s} dispatch={dispatch} whole={whole} onWhole={onWhole} onFull={onFull} />
        <div ref={list} className="pal-side-tabs" role="tablist" aria-label="Settings" onKeyDown={onKey}>
          {TABS.map((t) => (
            <button
              key={t.id}
              id={`pal-tab-${t.id}`}
              type="button"
              role="tab"
              aria-selected={t.id === tab}
              aria-controls="pal-tabpanel"
              tabIndex={t.id === tab ? 0 : -1}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="pal-side-body" id="pal-tabpanel" role="tabpanel" aria-labelledby={`pal-tab-${tab}`}>
          {tab === 'colour' ? (
            <>
              <RoleStrip roles={roles} active={s.active} dispatch={dispatch} />
              <SuggestRow s={s} dispatch={dispatch} />
              <RolePicker
                role={s.active}
                color={roles[s.active]}
                ground={roles.ground}
                lock={s.locks[s.active]}
                active
                dispatch={dispatch}
              />
              <Adjusters role={s.active} color={roles[s.active]} dispatch={dispatch} />
            </>
          ) : null}
          {tab === 'type' ? <TypePanel s={s} dispatch={dispatch} /> : null}
          {tab === 'contrast' ? <ContrastPanel tokens={tokens} mode={s.mode} /> : null}
          {tab === 'shades' ? <ShadesPanel tokens={tokens} /> : null}
          {tab === 'export' ? <ExportPanel brief={brief} /> : null}
        </div>
      </div>
    </aside>
  );
}
