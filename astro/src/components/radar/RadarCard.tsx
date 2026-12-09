import type { ReactNode } from 'react';
import { radarHref, type RadarPieceMeta } from '../../data/radar';
import RadarFigure from './RadarFigure';
import { dayLong } from './rows';
import type { RadarLabels } from './types';
import './radar.css';

interface Props {
  piece: RadarPieceMeta;
  labels: RadarLabels;
  /** The figure on the card's right: moving, held at its rest frame, or none (the simple view). */
  figure?: 'live' | 'still' | 'none';
  /** The title's heading level: 2 on the radar page, 3 inside a section of another page. */
  level?: 2 | 3;
  /** The day's branch cards (RadarBranch), set under the words. */
  children?: ReactNode;
}

/** One radar write-up as a card: transparent, a hairline above it, small meta, the title and the
 *  one-sentence summary on the left, the piece's hidden-line figure on the right. The whole card is one
 *  link: the link's own box is the words, and its ::after covers the card (radar.css), so the figure and
 *  the space around it open the piece too, while a branch card set inside keeps its own link. */
export default function RadarCard({ piece, labels, figure = 'live', level = 2, children }: Props) {
  const Title = level === 2 ? 'h2' : 'h3';
  const tags = piece.tags.map((tag) => labels.tags[tag] ?? tag);
  return (
    <article className="radar-card" data-radar-card={piece.kind}>
      <a className="radar-card-link" href={radarHref(piece.id)}>
        <span className="radar-meta">
          <time className="radar-card-date" dateTime={piece.day}>
            {dayLong(piece.day)}
          </time>
          <span className="radar-cat">{labels.categories[piece.category] ?? piece.category}</span>
          {piece.verdict ? <span data-radar-verdict={piece.verdict}>verdict · {piece.verdict}</span> : null}
        </span>
        <Title className="radar-title">{piece.title}</Title>
        <span className="radar-summary">{piece.summary}</span>
        <span className="radar-tags">
          {piece.repo ? <span className="radar-repo">{piece.repo}</span> : null}
          <span>{tags.join(' · ')}</span>
        </span>
      </a>
      {children}
      {figure === 'none' || piece.figure === undefined ? null : <RadarFigure scene={piece.figure} still={figure === 'still'} />}
    </article>
  );
}
