import type { OfficeView } from '../../../lib/games/officemania/src/engine/views';
import { clock } from '../../../lib/games/officemania/web/src/read';
import * as C from '../../../lib/games/officemania/web/src/words/common';
import { HOOK as H } from '../../../lib/games/officemania/web/src/hooks';
import { heardMeter } from './words';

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
    <div className="om-meter" data-om={H.meter} data-quarter={meter.quarter} data-delivered={meter.delivered} data-target={meter.target} data-ms-left={meter.ms_left} data-big={big || undefined}>
      <div className="om-meter-words">
        <span>{C.quarterNo(meter.quarter)}</span>
        <span className="om-meter-count">{C.meterSoFar(Math.round(meter.delivered), Math.round(meter.target))}</span>
        <span className="om-meter-clock" data-om={H.time_left}>{C.timeLeft(clock(meter.ms_left))}</span>
        <span className="om-strikes">{C.missedQuarters(strikes)}</span>
      </div>
      <div className="om-bar" role="meter" aria-valuemin={0} aria-valuemax={Math.round(meter.target)} aria-valuenow={Math.round(meter.delivered)} aria-label={C.LABEL.ceo_meter} aria-valuetext={heardMeter(Math.round(meter.delivered), Math.round(meter.target), ahead)}>
        <div className="om-fill" data-pace={ahead ? 'ahead' : 'behind'} style={{ width: share(meter.delivered) }} />
        <div className="om-pace" style={{ left: share(meter.pace) }} title={C.LABEL.pace} />
      </div>
    </div>
  );
}
