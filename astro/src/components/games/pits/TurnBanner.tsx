import { useEffect } from 'react';

export type TurnState = 'mine' | 'theirs' | 'alarm' | 'braced' | 'over';

interface Props {
  state: TurnState;
  /** A few words in capitals that say whose move it is, and a line on what to do. */
  head: string;
  line: string;
}

/** What the table is waiting on, as the loudest thing on the page. Your own turn fills the banner
 *  with the signal colour; a meltdown aimed at you flashes it and buzzes a phone. */
export default function TurnBanner({ state, head, line }: Props) {
  useEffect(() => {
    if (state === 'alarm' && 'vibrate' in navigator) navigator.vibrate([180, 90, 180]);
  }, [state]);
  return (
    <div className="pits-banner-turn pits-status" role="status" data-state={state}>
      <strong>
        {state === 'alarm' && <span aria-hidden="true">⚠ </span>}
        {head}
      </strong>
      <span>{line}</span>
    </div>
  );
}
