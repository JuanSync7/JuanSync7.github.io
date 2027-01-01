import * as W from '../../../../lib/games/officemania/web/src/words/tasks';
import { HOOK as H } from '../../../../lib/games/officemania/web/src/hooks';

interface Props {
  side: number;
  at: number;
  bay: number;
  crates: number[];
}

/** The stock room from above, a square each: the forklift, the loading bay, the crates and the free floor.
 *  Squares are counted along each row from the top left. */
export default function Floor({ side, at, bay, crates }: Props) {
  return (
    <div className="om-floor" role="img" aria-label={W.floorWords(side, at, bay, crates)} data-om={H.floor} data-side={side} data-at={at} data-bay={bay} data-crates={JSON.stringify(crates)} style={{ gridTemplateColumns: `repeat(${side}, minmax(0, 1fr))`, maxWidth: `calc(${side} * var(--pp-om-square))` }}>
      {Array.from({ length: side * side }, (_x, i) => {
        const what = i === at ? 'fork' : i === bay ? 'bay' : crates.includes(i) ? 'crate' : undefined;
        return (
          <span key={i} className="om-square" data-what={what}>
            {what ? W.LABEL[what] : null}
          </span>
        );
      })}
    </div>
  );
}
