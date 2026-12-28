import { useLayoutEffect } from 'react';
import { dropKeptMark } from './edge';

/** Says the office this browser came back to is drawn (or has said why it cannot be): the mark the
 *  page's first script left goes in the same frame, so the room it held, and what it kept out of sight
 *  under the game, are let go as the office takes the place. Only screens the build never draws use it. */
export function useDrawn(drawn: boolean): void {
  useLayoutEffect(() => {
    if (drawn) dropKeptMark();
  }, [drawn]);
}
