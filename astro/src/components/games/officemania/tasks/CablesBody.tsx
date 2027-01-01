import { list, num, nums, strs, type Fields } from '../../../../lib/games/officemania/web/src/read';
import * as W from '../../../../lib/games/officemania/web/src/words/tasks';
import CableHalf from './CableHalf';
import PlaceRows from './PlaceRows';
import type { TaskProps } from './task-props';

/** The cables across two phones: the first shows the row each device's cable leaves at, the second the
 *  port each row ends in, with a row of ports to plug each device into. */
export default function CablesBody({ item, act }: TaskProps) {
  const v: Fields = item.view;
  const devices = strs(v.devices);
  const numbers = devices.map((_d, i) => i + 1);
  if (item.role === 0) return <CableHalf left={devices} right={numbers.map(W.rowNo)} to={nums(v.rows)} torn="leaves" words={W.cablesLeave(devices, nums(v.rows))} />;
  return (
    <>
      <CableHalf left={numbers.map(W.rowNo)} right={numbers.map(W.portNo)} to={nums(v.ends)} torn="arrives" words={W.cablesEnd(nums(v.ends))} />
      {num(v.tries) ? <p className="om-note">{W.notRight(num(v.tries))}</p> : null}
      <PlaceRows items={devices} slots={devices.length} got={list(v.got)} act={act} />
    </>
  );
}
