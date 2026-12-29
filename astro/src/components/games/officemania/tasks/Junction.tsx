import { junction } from '../../../../figures/kit/office/junction';
import RuleArt from '../../RuleArt';

/** A junction from above, in the rulebook's hand. The one who holds the route sees the turn to take. */
export default function Junction({ turn, words }: { turn: string | null; words: string }) {
  return (
    <div className="om-junction">
      <RuleArt drawing={junction(turn)} label={words} />
    </div>
  );
}
