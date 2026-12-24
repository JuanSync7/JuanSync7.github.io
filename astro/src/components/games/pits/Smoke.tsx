interface Props {
  at: readonly [number, number];
  /** A toxic cloud over a reactor, a cooling tower's plume, the wisp over a wrecked reactor, or the
   *  steam a stack or a tower breathes all the time. */
  kind: 'cloud' | 'plume' | 'wisp' | 'steam';
  /** When the first puff leaves, in milliseconds. */
  delay?: number;
}

const PUFFS = [0, 1, 2, 3, 4, 5] as const;
const GAP = { cloud: 110, plume: 190, wisp: 900, steam: 1400 } as const;

/** Smoke: a few puffs that leave one after another, each rising, spreading and thinning. They move
 *  by transform and opacity alone (pits-fx.css). Steam is drawn in the pen's line, not orange. */
export default function Smoke({ at, kind, delay = 0 }: Props) {
  return (
    <span
      className="pits-smoke"
      data-kind={kind}
      style={{ left: `${at[0]}cqw`, top: `${at[1]}cqw` }}
      aria-hidden="true"
    >
      {PUFFS.map((i) => (
        <i key={i} style={{ animationDelay: `${delay + i * GAP[kind]}ms` }} />
      ))}
    </span>
  );
}
