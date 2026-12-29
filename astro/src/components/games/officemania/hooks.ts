/** The hook names that exist only on the site's screens. Every other control and region answers to the
 *  game's own name for it, from the game's table (lib/games/officemania/web/src/hooks.ts, synced and
 *  never edited here), drawn as `data-om={H.open_office}` with the same `data-*` facts beside it as the
 *  game's screens draw. A name goes here only when the game has no control or region like it, and
 *  officemania:check fails a name here that the game's table also holds. Beside these, the site adds
 *  one fact of its own to a game hook: `data-seat` on a phone of the page (from 1). The other `data-*`
 *  the site sets (`data-timed`, `data-late` and `data-move` on a card, `data-for-me`, `data-unread`,
 *  `data-big`) are states its style sheet draws by, and no check plays by them. */
export const OWN = {
  // Which side of a practice office shows, where the page is too narrow for both. A phone's carries `data-seat`.
  side_office: 'side-office',
  side_phone: 'side-phone',
  // The third of the mail's tabs and the last of the chat's: a new mail, a new group. The game's own page keeps both forms open under the lists.
  mail_new: 'mail-new',
  group_new: 'group-new',
  // The office news from before the newest, which the office screen folds away.
  news_earlier: 'news-earlier',
} as const;

export type OwnHook = (typeof OWN)[keyof typeof OWN];
