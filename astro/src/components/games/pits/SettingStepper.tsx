import type { SettingArt } from '../../../figures/kit/cards/settingart';
import InkKey from './InkKey';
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
          <InkKey
            onClick={() => onChange(value - 1)}
            disabled={value <= lo}
            aria-label={`Fewer ${label.toLowerCase()}`}
          >
            −
          </InkKey>
        )}
        <output>{value}</output>
        {onChange && (
          <InkKey onClick={() => onChange(value + 1)} disabled={value >= hi} aria-label={`More ${label.toLowerCase()}`}>
            +
          </InkKey>
        )}
      </div>
    </div>
  );
}
