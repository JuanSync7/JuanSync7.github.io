import type { OfficeView } from '../../../lib/games/officemania/src/engine/views';
import { clock } from '../../../lib/games/officemania/web/src/read';

interface Props {
  meter: NonNullable<OfficeView['meter']>;
  strikes: number;
  big?: boolean;
}

/** The CEO meter: what the office has delivered this quarter against its target, and where it should be by now. */
export default function Meter({ meter, strikes, big = false }: Props) {
  const share = (n: number): string => `${Math.min(100, (100 * n) / meter.target)}%`;
  const ahead = meter.delivered >= meter.pace;
  return (
    <div className="om-meter" data-big={big || undefined}>
      <div className="om-meter-words">
        <span>Quarter {meter.quarter}</span>
        <span className="om-meter-count">
          CEO meter {Math.round(meter.delivered)} / {Math.round(meter.target)}
        </span>
        <span className="om-meter-clock">{clock(meter.ms_left)} left</span>
        <span className="om-strikes">Missed quarters: {strikes}</span>
      </div>
      <div className="om-bar" role="meter" aria-valuemin={0} aria-valuemax={Math.round(meter.target)} aria-valuenow={Math.round(meter.delivered)} aria-label="CEO meter" aria-valuetext={`${Math.round(meter.delivered)} of ${Math.round(meter.target)}, ${ahead ? 'ahead of' : 'behind'} where the office should be by now`}>
        <div className="om-fill" data-pace={ahead ? 'ahead' : 'behind'} style={{ width: share(meter.delivered) }} />
        <div className="om-pace" style={{ left: share(meter.pace) }} title="Where the office should be by now" />
      </div>
    </div>
  );
}
