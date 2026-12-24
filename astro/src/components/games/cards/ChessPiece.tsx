import { CARD_H, CARD_W } from '../../../figures/kit/cards/faces';
import { pieceArt, type PieceId } from '../../../figures/kit/cards/pieces';
import Marks from './Marks';
import './playing-card.css';

interface Props {
  piece: PieceId;
  /** Dark pieces are drawn in ink and shaded close; light ones in the signal, shaded sparsely. */
  side: 'dark' | 'light';
  className?: string;
}

/** One chess piece in isometric pen and ink, as the court cards draw their knight, queen and
 *  king. Every piece stands on the same sheet, so a row of them keeps its true heights. */
export default function ChessPiece({ piece, side, className }: Props) {
  return (
    <svg
      className={`pc${className ? ` ${className}` : ''}`}
      viewBox={`0 0 ${CARD_W} ${CARD_H}`}
      role="img"
      aria-label={`The ${side} ${piece}`}
    >
      <Marks marks={pieceArt(piece, side)} />
    </svg>
  );
}
