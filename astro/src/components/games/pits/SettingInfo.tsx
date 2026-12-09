import { useEffect, useId, useRef, useState } from 'react';
import { SETTING_ART, type SettingArt } from '../../../figures/kit/cards/settingart';
import { SETTING_HELP } from '../../../data/games';
import RuleArt from '../RuleArt';

/** The "i" beside a setting: hovered, focused or tapped, it shows a drawing of what the setting
 *  changes at the table and a line saying so. Escape or a tap elsewhere closes it. */
export default function SettingInfo({ of, label }: { of: SettingArt; label: string }) {
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const box = useRef<HTMLSpanElement | null>(null);
  const id = useId();
  const help = SETTING_HELP[of];

  useEffect(() => {
    if (!pinned) return;
    const away = (e: PointerEvent) => {
      if (e.target instanceof Node && !box.current?.contains(e.target)) [setPinned, setOpen].forEach((f) => f(false));
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && [setPinned, setOpen].forEach((f) => f(false));
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', esc);
    };
  }, [pinned]);

  return (
    <span
      ref={box}
      className="pits-info"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => pinned || setOpen(false)}
    >
      <button
        type="button"
        className="pits-info-i"
        aria-label={`What ${label} does`}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          setPinned(!pinned);
          setOpen(!pinned);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => pinned || setOpen(false)}
      >
        i
      </button>
      {open && (
        <span className="pits-info-pop" id={id} role="tooltip">
          <RuleArt drawing={SETTING_ART[of]} label={`Drawing: ${help}`} />
          <span className="pits-info-text">{help}</span>
        </span>
      )}
    </span>
  );
}
