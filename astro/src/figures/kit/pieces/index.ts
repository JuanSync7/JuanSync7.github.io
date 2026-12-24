import type { PieceScene } from '../piecescene';
import * as LIST from './list';

/** Every post's and article's own cover scene, by its slug (the scenes listed in list.ts). The build bakes
 *  and checks each through kit/hiddenline.ts; a page loads only the ones it shows (kit/piecescene.ts). */
export const PIECE_LISTED: readonly PieceScene[] = Object.values(LIST);
export const PIECE_SCENES: Readonly<Record<string, PieceScene>> = Object.fromEntries(
  PIECE_LISTED.map((s) => [s.id, s]),
);
