import type { SettingArt } from '../../../figures/kit/cards/settingart';
import SettingInfo from './SettingInfo';

interface Props {
  label: string;
  value: number;
  range: readonly [number, number];
  /** The drawing behind the setting's "i". */
  info: SettingArt;
  onChange?: (v: number) => void;
}

/** A number the host steps up or down within its range; a guest reads it. */
export default function SettingStepper({ label, value, range: [lo, hi], info, onChange }: Props) {
  return (
    <div className="pits-setting">
      <span className="pits-setting-name">
        {label}
        <SettingInfo of={info} label={label.toLowerCase()} />
      </span>
      <div className="pits-stepper">
        {onChange && (
          <button type="button" onClick={() => onChange(value - 1)} disabled={value <= lo} aria-label={`Fewer ${label.toLowerCase()}`}>
            −
          </button>
        )}
        <output>{value}</output>
        {onChange && (
          <button type="button" onClick={() => onChange(value + 1)} disabled={value >= hi} aria-label={`More ${label.toLowerCase()}`}>
            +
          </button>
        )}
      </div>
    </div>
  );
}
