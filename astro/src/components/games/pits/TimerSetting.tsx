import { useState } from 'react';
import type { SettingArt } from '../../../figures/kit/cards/settingart';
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

/** A number the host sets, a clock by default: a few usual values, or any whole number in the range. */
export default function TimerSetting({ label, value, presets, range: [lo, hi], onChange, unit = CLOCK, info }: Props) {
  const [custom, setCustom] = useState(!presets.includes(value));
  const open = custom || !presets.includes(value);
  const clamp = (n: number): number => Math.min(hi, Math.max(lo, Math.round(n)));
  return (
    <div className="pits-setting">
      <span className="pits-setting-name">
        {label}
        <SettingInfo of={info} label={label.toLowerCase()} />
      </span>
      <div className="pits-pick" role="group" aria-label={label}>
        {presets.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={!open && t === value}
            disabled={!onChange}
            onClick={() => {
              setCustom(false);
              onChange?.(t);
            }}
          >
            {t ? `${t}${unit.short}` : unit.zero}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={open}
          disabled={!onChange}
          onClick={() => {
            setCustom(true);
            if (!value) onChange?.(clamp(lo));
          }}
        >
          Custom
        </button>
        {open && (
          <label className="pits-custom">
            <input
              type="number"
              inputMode="numeric"
              min={lo}
              max={hi}
              step={1}
              value={value || lo}
              disabled={!onChange}
              onChange={(e) => Number.isFinite(e.target.valueAsNumber) && onChange?.(clamp(e.target.valueAsNumber))}
              aria-label={`${label}, in ${unit.long} (${lo} to ${hi})`}
            />
            <span>{unit.short}</span>
          </label>
        )}
      </div>
    </div>
  );
}
