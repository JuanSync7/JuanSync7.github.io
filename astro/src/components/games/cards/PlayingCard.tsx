import { backArt, MONOGRAM, MONOGRAM_PLACE } from '../../../figures/kit/cards/back';
import { CARD_H, CARD_W, faceArt, suitGlyph, type RankId } from '../../../figures/kit/cards/faces';
import type { Mark } from '../../../figures/kit/cards/geometry';
import { slab } from '../../../figures/kit/cards/slab';
import type { SuitId } from '../../../figures/kit/cards/suits';
import './playing-card.css';

interface Props {
  /** The face to show; without one the card lies face down. */
  card?: { rank: RankId; suit: SuitId };
  /** For a card too small to read its corners (a pit on a phone): one large rank over its suit. */
  compact?: boolean;
  className?: string;
}

const RANK_NAMES: Partial<Record<RankId, string>> = { A: 'Ace', J: 'Jack', Q: 'Queen', K: 'King' };
const SUIT_NAMES: Record<SuitId, string> = { S: 'spades', H: 'hearts', D: 'diamonds', C: 'clubs' };

export const cardName = (rank: RankId, suit: SuitId): string => `${RANK_NAMES[rank] ?? rank} of ${SUIT_NAMES[suit]}`;

const paths = (marks: readonly Mark[]) =>
  marks.map((m, i) => <path key={i} d={m.d} className={`pc-${m.role}${m.accent ? ' pc-accent' : ''}`} />);

function Index({ rank, suit }: { rank: RankId; suit: SuitId }) {
  const accent = suit === 'H' || suit === 'D';
  return (
    <>
      <text className={`pc-rank${accent ? ' pc-accent' : ''}`} x={13} y={21} textAnchor="middle">
        {rank}
      </text>
      {paths(suitGlyph(suit, 13, 31, 5))}
    </>
  );
}

/** One playing card, drawn from the card kit: an isometric pen-and-ink face, or the monogram back. */
export default function PlayingCard({ card, compact = false, className }: Props) {
  const cls = `pc${className ? ` ${className}` : ''}`;
  if (!card)
    return (
      <svg className={cls} viewBox={`0 0 ${CARD_W} ${CARD_H}`} role="img" aria-label="A card, face down">
        <rect className="pc-sheet" x={1} y={1} width={CARD_W - 2} height={CARD_H - 2} rx={7} />
        {paths(backArt())}
        <g transform={MONOGRAM_PLACE} className="pc-mark">
          {MONOGRAM.ties.map((d) => (
            <path key={d} d={d} className="pc-mark-tie" />
          ))}
          <path d={MONOGRAM.s} className="pc-mark-s" />
          <path d={MONOGRAM.j} className="pc-mark-j" />
          {MONOGRAM.pins.map(([x, y]) => (
            <circle key={y} cx={x} cy={y} r={8} className="pc-mark-pin" />
          ))}
        </g>
      </svg>
    );
  const { rank, suit } = card;
  const accent = suit === 'H' || suit === 'D';
  return (
    <svg className={cls} viewBox={`0 0 ${CARD_W} ${CARD_H}`} role="img" aria-label={cardName(rank, suit)}>
      <rect className="pc-sheet" x={1} y={1} width={CARD_W - 2} height={CARD_H - 2} rx={7} />
      {compact ? (
        <>
          <text className={`pc-rank pc-rank-big${accent ? ' pc-accent' : ''}`} x={50} y={62} textAnchor="middle">
            {rank}
          </text>
          {paths(slab(suit, 50, 100, 19))}
        </>
      ) : (
        <>
          {paths(faceArt(rank, suit))}
          <Index rank={rank} suit={suit} />
          <g transform={`rotate(180 ${CARD_W / 2} ${CARD_H / 2})`}>
            <Index rank={rank} suit={suit} />
          </g>
        </>
      )}
    </svg>
  );
}
