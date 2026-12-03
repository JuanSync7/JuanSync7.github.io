/** The games area (/games/): each game on the shelf, and the house rules of Meltdown. */

export const GAMES = [
  {
    href: '/games/meltdown/',
    kind: 'card game',
    title: 'Meltdown',
    blurb: 'You each run a reactor at the same plant, and nobody wants the blame. Play a card into any reactor. One that hits exactly 21 melts down and its operator takes the blame, unless they can pass it on. Push one past 21 and the blame is yours.',
    cta: 'Open a room',
    notes: ['2 to 8 players', 'rooms by code, no sign-up'],
  },
] as const;

/** How to play, a drawing a step (figures/kit/cards/tutorial.ts holds the drawings). */
export const STEPS = [
  { art: 'plant', title: 'You each run a reactor', text: 'You are operators at one nuclear plant. Each of you runs a reactor and two more are shared. Every reactor has a gauge that starts at 0, and everyone holds four cards and a few lives.' },
  { art: 'play', title: 'Play one card into any reactor', text: 'On your turn, drag a card onto any reactor: yours, someone else’s or a shared one. Its gauge goes up by the card. Number cards count their number, face cards count 10, and an ace counts 1 (or 11 if the host allows). Then you draw back to four.' },
  { art: 'meltdown', title: 'Exactly 21 is a meltdown', text: 'Take a reactor to exactly 21 and it melts down. Whoever runs it is blamed and stands to lose a life. On your own reactor that is you. On a shared reactor, you choose who is blamed.' },
  { art: 'pass', title: 'Pass the blame', text: 'If a meltdown is aimed at you, the page flashes and a short clock starts. Play a card that takes another reactor to exactly 21 and the blame moves to its operator, who gets the same chance. One meltdown often sets off the next: a chain reaction.' },
  { art: 'overload', title: 'Past 21 is an overload', text: 'Push any reactor past 21 and the blame is yours, whoever runs it. You must play a card every turn, so if every card you hold would overload every reactor, you still play one and lose a life.' },
  { art: 'clocks', title: 'Two clocks', text: 'The host sets both. The turn timer is how long you have to play: when it runs out, the table plays a random card from your hand. The time to react is shorter, and it is how long you have to pass the blame. You can also choose to take the blame, and nobody can tell, because it only lands when that clock runs out. The host can turn either clock off.' },
  { art: 'wasted', title: 'Out of lives, your reactor is wasted', text: 'Every blame costs a life and the reactor is drained back to 0. Run out of lives and your reactor is written off. By default the round ends when the first player is out. The host can play to the last one standing.' },
] as const;

export const RULES = [
  { title: 'The plant', text: 'You are all operators at one nuclear plant. Each of you runs a reactor, and two more are shared. When a reactor goes, the waste is drained to the waste yard and somebody is blamed for it. Every blame costs a life. Run out of lives and your reactor is written off: wasted.' },
  { title: 'The table', text: 'Each player has one core of their own, and two shared cores sit in the middle. Every core starts at 0. Everyone holds four cards.' },
  { title: 'Card values', text: 'Number cards count their number. Jack, queen and king count 10. An ace counts 1, or 11 if the host allows it, chosen as you play it.' },
  { title: 'Your turn', text: 'Play one card onto any core: yours, an opponent’s or a shared one. The core’s total goes up by the card. Then you draw back to four.' },
  { title: 'Meltdown', text: 'A core that reaches exactly 21 melts down. On your own core, it lands on you. On an opponent’s core, it is aimed at them. On a shared core, you choose who it is aimed at.' },
  { title: 'Pass the blame', text: 'A player with a meltdown aimed at them has a few seconds to pass the blame (or as long as they like, if the host turns that clock off): play a card that takes another core to exactly 21, and the blame moves to that core’s operator, who gets the same chance. Whoever does not pass it on is blamed and loses a life, and the core is drained back to 0.' },
  { title: 'Chain reaction', text: 'One meltdown often sets off the next, as it is passed from player to player. The table keeps count.' },
  { title: 'Keeping a straight face', text: 'You may take a meltdown you could have passed on, and nobody can tell: it only lands when the clock runs out, whether you could not pass it or chose not to. With the reaction clock off there is no cover: taking it lands at once.' },
  { title: 'Overload', text: 'Push any core past 21 and the blame is yours, whoever runs the core: you lose a life. The core is drained back to 0.' },
  { title: 'No safe move', text: 'You must play a card every turn. If every card you hold would take every core past 21, you still play one: that core overloads and you lose a life.' },
  { title: 'The shoe', text: 'One deck seats six and seven or more play with two. Cleared cards are shuffled back in only when the draw pile runs out, or at a hidden cut card if the host picks that, so nobody can count to the end.' },
  { title: 'The clock', text: 'The host sets how long a player has to react to a meltdown, and may set a limit on a turn. If your turn runs out, the table plays a random card from your hand. If you run out while choosing who a shared core lands on, it lands on you.' },
  { title: 'Ending', text: 'By default the round ends when the first player runs out of lives: they lose and everyone else survives. The host can switch to last one standing.' },
] as const;
