import { CARD_H, CARD_W } from '../../../figures/kit/cards/faces';
import { isBright, powerArt, powerFrame, powerSign, type PowerSign } from '../../../figures/kit/cards/powerart';
import Marks from './Marks';
import './playing-card.css';

interface Props {
  kind: PowerSign;
  /** How much a minus card takes off. */
  n?: number;
  /** What it is called, for a screen reader. */
  name: string;
  /** For a card too small to read its corners: one large sign in the frame. */
  compact?: boolean;
}

function Corner({ sign, bright }: { sign: string; bright: boolean }) {
  return (
    <text className={`pc-rank${bright ? ' pc-accent' : ''}`} x={20} y={30} textAnchor="middle">
      {sign}
    </text>
  );
}

/** One power card, drawn from the card kit: its sign in block letters inside a clipped frame. */
export default function PowerCard({ kind, n = 0, name, compact = false }: Props) {
  const [sign, bright] = [powerSign(kind, n), isBright(kind)];
  const corner = <Corner sign={sign} bright={bright} />;
  return (
    <svg className="pc" viewBox={`0 0 ${CARD_W} ${CARD_H}`} role="img" aria-label={`Power card: ${name}`}>
      <rect className="pc-sheet" x={1} y={1} width={CARD_W - 2} height={CARD_H - 2} rx={7} />
      <Marks marks={compact ? powerFrame(bright) : powerArt(kind, n)} />
      {compact ? (
        <text className={`pc-rank pc-rank-big${bright ? ' pc-accent' : ''}`} x={50} y={90} textAnchor="middle">
          {sign}
        </text>
      ) : (
        corner
      )}
      {!compact && <g transform={`rotate(180 ${CARD_W / 2} ${CARD_H / 2})`}>{corner}</g>}
    </svg>
  );
}
