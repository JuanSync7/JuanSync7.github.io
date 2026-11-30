/** The games area (/games/): each game on the shelf, and the house rules of 21 Pits. */

export const GAMES = [
  {
    href: '/games/pits/',
    kind: 'card game',
    title: '21 Pits',
    blurb: 'Every player has a pit and there are two more in the middle. Play a card onto any of them. Exactly 21 costs a life, and so does going over.',
    cta: 'Open a room',
    notes: ['2 to 8 players', 'rooms by code, no sign-up'],
  },
] as const;

export const RULES = [
  { title: 'The table', text: 'Each player has one pit of their own, and two shared pits sit in the middle. Every pit starts at 0. Everyone holds four cards.' },
  { title: 'Card values', text: 'Number cards count their number. Jack, queen and king count 10. An ace counts 1, or 11 if the host allows it, chosen as you play it.' },
  { title: 'Your turn', text: 'Play one card onto any pit: yours, an opponent’s or a shared one. The pit’s total goes up by the card. Then you draw back to four.' },
  { title: 'Exact 21', text: 'On your own pit, you lose a life. On an opponent’s pit, they lose one. On a shared pit, you choose any player to lose one. The pit clears to 0.' },
  { title: 'Pass the bullet', text: 'You never have to feed your own pit. Push a dangerous pit closer to 21 and leave it for the next player to deal with, or load up the shared pits early.' },
  { title: 'Bust', text: 'Push any pit over 21 and you lose a life yourself, whoever owns the pit. The pit clears to 0.' },
  { title: 'No safe move', text: 'You must play a card every turn. If every card you hold would take every pit past 21, you still play one: that pit clears and you lose a life.' },
  { title: 'The shoe', text: 'One deck seats six and seven or more play with two. Cleared cards are shuffled back in only when the draw pile runs out, or at a hidden cut card if the host picks that, so nobody can count to the end.' },
  { title: 'Ending', text: 'By default the round ends when the first player runs out of lives: they lose and everyone else survives. The host can switch to last one standing.' },
] as const;
