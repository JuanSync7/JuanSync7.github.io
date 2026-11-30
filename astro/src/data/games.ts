/** The games area (/games/): each game on the shelf, and the house rules of Meltdown. */

export const GAMES = [
  {
    href: '/games/meltdown/',
    kind: 'card game',
    title: 'Meltdown',
    blurb: 'Every player has a core and there are two more in the middle. Play a card onto any of them. A core that hits exactly 21 melts down and costs a life. Push one past 21 and the life is yours.',
    cta: 'Open a room',
    notes: ['2 to 8 players', 'rooms by code, no sign-up'],
  },
] as const;

export const RULES = [
  { title: 'The table', text: 'Each player has one core of their own, and two shared cores sit in the middle. Every core starts at 0. Everyone holds four cards.' },
  { title: 'Card values', text: 'Number cards count their number. Jack, queen and king count 10. An ace counts 1, or 11 if the host allows it, chosen as you play it.' },
  { title: 'Your turn', text: 'Play one card onto any core: yours, an opponent’s or a shared one. The core’s total goes up by the card. Then you draw back to four.' },
  { title: 'Meltdown', text: 'A core that reaches exactly 21 melts down. On your own core, it lands on you. On an opponent’s core, it is aimed at them. On a shared core, you choose who it is aimed at.' },
  { title: 'Pass it on', text: 'A player with a meltdown aimed at them has a few seconds to pass it on: play a card that takes another core to exactly 21, and the blast moves to that core’s owner, who gets the same chance. Whoever does not pass it on loses a life, and the core resets to 0.' },
  { title: 'Chain reaction', text: 'One meltdown often sets off the next, as it is passed from player to player. The table keeps count.' },
  { title: 'Keeping a straight face', text: 'You may take a meltdown you could have passed on, and nobody can tell: it only lands when the clock runs out, whether you could not pass it or chose not to.' },
  { title: 'Overload', text: 'Push any core past 21 and you lose a life yourself, whoever owns the core. The core resets to 0.' },
  { title: 'No safe move', text: 'You must play a card every turn. If every card you hold would take every core past 21, you still play one: that core overloads and you lose a life.' },
  { title: 'The shoe', text: 'One deck seats six and seven or more play with two. Cleared cards are shuffled back in only when the draw pile runs out, or at a hidden cut card if the host picks that, so nobody can count to the end.' },
  { title: 'The clock', text: 'The host sets how long a player has to react to a meltdown, and may set a limit on a turn. If your turn runs out, the table plays a random card from your hand. If you run out while choosing who a shared core lands on, it lands on you.' },
  { title: 'Ending', text: 'By default the round ends when the first player runs out of lives: they lose and everyone else survives. The host can switch to last one standing.' },
] as const;
