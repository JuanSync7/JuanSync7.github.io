import { useState } from 'react';
import type { SettingArt } from '../../../figures/kit/cards/settingart';
import InkKey from './InkKey';
import SettingInfo from './SettingInfo';

interface Props {
  label: string;
  /** Seconds, or 0 for no clock (or the setting's own meaning of 0, named by `zero`). */
  value: number;
  presets: readonly number[];
  /** The fewest and most seconds a custom clock may run. */
  range: readonly [number, number];
  /** Absent for a guest, who reads the setting but cannot change it. */
  onChange?: (seconds: number) => void;
  /** What a value is counted in, short and long, and what 0 is called. A clock by default. */
  unit?: { short: string; long: string; zero: string };
  /** The drawing behind the setting's "i". */
  info: SettingArt;
}

const CLOCK = { short: 's', long: 'seconds', zero: 'Off' } as const;

/** A number the host sets, a clock by default: a few usual values, or any whole number in the range.
 *  The custom field holds what is being typed, which may be nothing or a number not finished yet.
 *  The setting changes only when that is a number in the range; until then it stays what it was. */
export default function TimerSetting({ label, value, presets, range: [lo, hi], onChange, unit = CLOCK, info }: Props) {
  const [draft, setDraft] = useState<string | null>(null);
  const own = !presets.includes(value);
  const open = own || draft !== null;
  const text = draft ?? (own ? String(value) : '');
  const custom = own || (draft !== null && Number(draft) === value && draft !== '');
  const fits = (t: string): boolean => t !== '' && Number(t) >= lo && Number(t) <= hi;

  const type = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, String(hi).length);
    setDraft(digits);
    if (fits(digits)) onChange?.(Number(digits));
  };
  /** Leaving the field: a number outside the range goes to its nearest end; an empty field stays empty. */
  const leave = () => {
    if (!draft || fits(draft)) return;
    const near = Math.min(hi, Math.max(lo, Number(draft)));
    setDraft(String(near));
    onChange?.(near);
  };

  return (
    <div className="pits-setting">
      <span className="pits-setting-name">
        {label}
        <SettingInfo of={info} label={label.toLowerCase()} />
      </span>
      <div className="pits-pick" role="group" aria-label={label}>
        {presets.map((t) => (
          <InkKey
            key={t}
            aria-pressed={!custom && t === value}
            disabled={!onChange}
            onClick={() => {
              setDraft(null);
              onChange?.(t);
            }}
          >
            {t ? `${t}${unit.short}` : unit.zero}
          </InkKey>
        ))}
        <InkKey aria-pressed={custom} aria-expanded={open} disabled={!onChange} onClick={() => setDraft((d) => d ?? text)}>
          Custom
        </InkKey>
        {open && (
          <label className="pits-custom">
            <input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              autoFocus={draft === ''}
              value={text}
              placeholder={`${lo}–${hi}`}
              disabled={!onChange}
              onChange={(e) => type(e.target.value)}
              onFocus={(e) => e.target.select()}
              onBlur={leave}
              onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
              aria-label={`${label}, in ${unit.long} (${lo} to ${hi})`}
            />
            <span>{unit.short}</span>
          </label>
        )}
      </div>
    </div>
  );
}
