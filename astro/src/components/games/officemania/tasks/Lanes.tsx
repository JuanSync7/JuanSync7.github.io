import { HOOK as H } from '../../../../lib/games/officemania/web/src/hooks';

interface Props {
  lanes: number;
  at: number | null;
  /** What stands in the lane `at`: the tin or the jar. */
  mark: string;
  pick?: (lane: number) => void;
}

/** A row of lanes with one thing standing in one of them. With `pick`, a lane can be chosen. */
export default function Lanes({ lanes, at, mark, pick }: Props) {
  return (
    <div className="om-lanes">
      {Array.from({ length: lanes }, (_x, i) => (
        <button type="button" key={i} className="om-key om-lane" data-om={H.lane} data-lane={i} data-on={i === at ? '' : undefined} disabled={!pick} aria-pressed={pick ? i === at : undefined} onClick={() => i !== at && pick?.(i)}>
          {i === at ? mark : i + 1}
        </button>
      ))}
    </div>
  );
}
