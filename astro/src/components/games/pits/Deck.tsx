import type { PlantSheet } from '../../../figures/kit/cards/plantsheet';
import PlayingCard from '../cards/PlayingCard';

/** The draw deck lying in the cradle on the fuel store's roof, and how many cards are left in it. */
export default function Deck({ sheet, left, shuffles }: { sheet: PlantSheet; left: number; shuffles: number }) {
  const at = { left: `${sheet.store[0]}cqw`, top: `${sheet.store[1]}cqw` };
  return (
    <>
      {/* Keyed on the reshuffles, so the deck riffles each time the shoe is shuffled again. */}
      <span
        key={shuffles}
        className="pits-deck"
        data-riffle={shuffles > 1 || undefined}
        style={{ ...at, width: `${sheet.deck[0]}cqw`, height: `${sheet.deck[1]}cqw` }}
        aria-hidden="true"
      >
        <PlayingCard />
      </span>
      <span className="pits-readout pits-deck-count" style={at}>
        <span className="pits-gauge" aria-label={`${left} cards to draw`}>
          {left}
        </span>
      </span>
    </>
  );
}
