import { OFFICEMANIA } from './officemania';

/** The games area (/games/): each game on the shelf, and the house rules of Meltdown. */

export const GAMES = [
  {
    art: 'cards',
    href: '/games/meltdown/',
    kind: 'card game',
    title: 'Meltdown',
    blurb: 'You each run a reactor at the same plant, and nobody wants the blame. Play a card into any reactor. One that hits exactly 21 melts down and its operator takes the blame, unless they can pass it on. Push one past 21 and the blame is yours.',
    cta: 'Open a room',
    notes: ['2 to 8 players, alone or in teams', 'rooms by code, no sign-up'],
  },
  // Officemania's card is written around facts synced from the game's own repository (officemania.ts).
  { art: 'office', href: OFFICEMANIA.href, kind: OFFICEMANIA.kind, title: OFFICEMANIA.title, blurb: OFFICEMANIA.blurb, cta: OFFICEMANIA.cta, notes: OFFICEMANIA.notes },
] as const;

/** How to play, a drawing a step (figures/kit/cards/tutorial.ts holds the drawings). */
export const STEPS = [
  { art: 'plant', title: 'You each run a reactor', text: 'You are operators at one nuclear plant. Each of you runs a reactor, and one to four more stand in the middle, shared (the host sets how many). Every reactor has a gauge that starts at 0. Everyone holds four cards and a few lives.' },
  { art: 'play', title: 'Play one card into any reactor', text: 'On your turn, drag a card onto any reactor: yours, someone else’s or a shared one. Its gauge goes up by the card. Number cards count their number, face cards count 10, and an ace counts 1 (or 11 if the host allows). Then you draw back to four.' },
  { art: 'meltdown', title: 'Exactly 21 is a meltdown', text: 'Take a reactor to exactly 21 and it melts down. Whoever runs it is blamed and stands to lose a life. On your own reactor that is you. On a shared reactor, you choose who is blamed.' },
  { art: 'pass', title: 'Pass the blame', text: 'If a meltdown is aimed at you, the page flashes and a short clock starts. Play a card that takes another reactor to exactly 21 and the blame moves to its operator, who gets the same chance. Or press Take the hit, and it lands at once.' },
  { art: 'chain', title: 'Chain reactions', text: 'Each pass sets off another meltdown, and the table counts them: ×2, ×3. Every card played in a chain is drawn back at once, so you always hold four. Whoever finally takes it loses one life, or, if the host sets it, a life for every meltdown in the chain.' },
  { art: 'overload', title: 'Past 21 is an overload', text: 'Push any reactor past 21, yours or anyone else’s, and it overloads. The blame is yours, it cannot be passed on, and the reactor drains back to 0. You must play a card every turn: if every card you hold would overload every reactor, play one anyway and lose a life.' },
  { art: 'clocks', title: 'Two clocks', text: 'The host sets both. The turn timer is how long you have to play: when it runs out, the table plays a random card from your hand. The time to react is shorter, and it is how long you have to pass the blame. If you would rather take it, press Take the hit and you do not have to wait. The host can turn either clock off.' },
  { art: 'wasted', title: 'Out of lives, your reactor is wasted', text: 'Every blame costs a life and the reactor is drained back to 0. Run out of lives and your reactor is written off. By default the round ends when the first player is out. The host can play to the last one standing.' },
  { art: 'teams', title: 'Team battles', text: 'The host can split the table into two, three or four teams of the same size. Your team’s reactors stand in a line along one edge of the plant, and you see your teammates’ cards. Teams take turns: the first player of each team, then the second of each. Everyone keeps their own lives, so a team that loses a player has one turn fewer. The last team standing wins.' },
  { art: 'health', title: 'The health silo', text: 'Each team has a health silo at the end of its line, and anyone can play on it. Take your own team’s to exactly 21 and you give a life to a teammate, or to yourself. Take another team’s to 21 and it is a meltdown: you choose which of them it is aimed at.' },
  { art: 'powers', title: 'Power cards', text: 'The host can give everyone a power card as well. On your turn you may tap it and play it with your card: it changes what the reactor reads, what your card counts for, or something else at the table. You never have to use it, and you draw a new one as soon as you do.' },
  { art: 'swap', title: 'Swap a power card', text: 'If you do not like the one you hold, press Swap it on your turn. You get a new one from the power deck, and it is ready on your next turn. You still play a card this turn.' },
] as const;

export const RULES = [
  { title: 'The plant', text: 'You are all operators at one nuclear plant. Each of you runs a reactor, and one to four more are shared. When a reactor goes, the waste is drained to the waste yard and somebody is blamed for it. Every blame costs a life. Run out of lives and your reactor is written off: wasted.' },
  { title: 'The table', text: 'Each player has one core of their own, and the shared cores (one to four, as the host sets) sit in the middle. Every core starts at 0. Everyone holds four cards.' },
  { title: 'Card values', text: 'Number cards count their number. Jack, queen and king count 10. An ace counts 1, or 11 if the host allows it, chosen as you play it.' },
  { title: 'Your turn', text: 'Play one card onto any core: yours, an opponent’s or a shared one. The core’s total goes up by the card. Then you draw back to four.' },
  { title: 'Meltdown', text: 'A core that reaches exactly 21 melts down. On your own core, it lands on you. On an opponent’s core, it is aimed at them. On a shared core, you choose who it is aimed at.' },
  { title: 'Pass the blame', text: 'A player with a meltdown aimed at them has a few seconds to pass the blame (or as long as they like, if the host turns that clock off): play a card that takes another core to exactly 21, and the blame moves to that core’s operator, who gets the same chance. Whoever does not pass it on is blamed and loses a life, and the core is drained back to 0.' },
  { title: 'Chain reaction', text: 'Each pass sets off another meltdown, and the table keeps count. Every card played is drawn back at once, so everyone in the chain holds four. Whoever takes it loses one life, or one for every meltdown in the chain if the host sets that.' },
  { title: 'Taking the hit', text: 'You may take a meltdown you could have passed on. Press Take the hit and it lands at once: you lose the life and the round moves on.' },
  { title: 'Overload', text: 'Push any core past 21 and the blame is yours, whoever runs the core: you lose a life. The core is drained back to 0.' },
  { title: 'No safe move', text: 'You must play a card every turn. If every card you hold would take every core past 21, you still play one: that core overloads and you lose a life.' },
  { title: 'The shoe', text: 'One deck seats six and seven or more play with two. Cleared cards are shuffled back in with the rest of the pile when the draw pile runs out, or at a hidden cut card if the host picks that. The host can place the cut card. Unless the host turns it off, any player still in may call a vote to reshuffle early: every person in the round must agree. If someone disagrees, it cannot be asked again until the next full turn.' },
  { title: 'Play-by-play', text: 'The table lists every card played unless the host turns the play-by-play off. Off, it lists only meltdowns, blame and reshuffles, and each core shows only its top card.' },
  { title: 'The clock', text: 'The host sets how long a player has to react to a meltdown, and may set a limit on a turn. If your turn runs out, the table plays a random card from your hand. If you run out while choosing who a shared core lands on, it lands on you.' },
  { title: 'Changing the rules', text: 'The host may ask to change the house rules in the middle of a round. Everyone at the table must agree. The new rules start with the next full turn, when the turn is back with whoever opened the round. If lives change, everyone gains or loses the same number, and nobody drops below one. Fewer decks wait for the next deal.' },
  { title: 'Team battles', text: 'Two, three or four teams of equal size, eight players at most. Each team has an edge of the plant: a reactor for each player in a line, and its health silo. There is one shared reactor for each team. Teammates see each other’s cards. Lives are each player’s own. Teams can change only between rounds.' },
  { title: 'Turns in a team battle', text: 'The turn goes round the teams: the first player of each, then the second of each, and so on. A player who is out is skipped, so their team has one turn fewer.' },
  { title: 'The health silo', text: 'Anyone may play on any health silo. If you take your own team’s to exactly 21, someone on your team who is still in gains a life, and you choose who. There is no limit on lives, and a player who is out cannot come back. If you take another team’s to exactly 21, it is a meltdown aimed at whoever you choose on that team, and they may pass it on. Your own health silo cannot be used to pass a meltdown on. Push any health silo past 21 and you lose a life, as with any core. When a whole team is out, its health silo closes.' },
  { title: 'Winning a team battle', text: 'A chain reaction always costs a life for every meltdown in it. The round goes on until one team is left, and everyone on it wins, those who are out included. If your time runs out while you choose, the life or the meltdown is yours.' },
  { title: 'Power cards', text: 'Off unless the host turns them on. Everyone holds one power card, from a deck of their own. On your turn you may play it with your card, keep it, or swap it. A played or swapped power card lies face up, and you draw another at once. When the power deck runs out, the used ones are shuffled back in. Rivals do not see the one you hold; teammates do.' },
  { title: 'Playing a power card', text: 'It is only for your own turn: you cannot use one to pass a meltdown on. A minus or a half works on the reactor first, then your card lands. The reactor never goes below 0. After that every rule is the same: exactly 21 is a meltdown and past 21 is an overload. On your own team’s health silo, 21 still gives a life.' },
  { title: 'Swapping a power card', text: 'You may swap once a turn, in place of playing the one you hold. The new one waits for your next turn. Swapping does not restart your clock, and you still play a card. If your turn runs out, the table plays a random card and leaves your power card alone.' },
  { title: 'Sound', text: 'The music is off until you turn it on, and each player has their own switch. It is calm while cards are played, and the plant’s alarm sounds while a meltdown is in flight. The instruments are public-domain recordings: VSCO 2 Community Edition by Versilian Studios.' },
  { title: 'Ending', text: 'By default the round ends when the first player runs out of lives: they lose and everyone else survives. The host can switch to last one standing.' },
] as const;

/** Playing it well: how to play, not which move to make. Shown under the rulebook's steps. */
export const STRATEGY = [
  { title: 'Keep the small cards', text: 'Twos, threes and fours finish a reactor that is close to 21 and pass a meltdown on. Hold them, and play your big cards early, while the reactors are low.' },
  { title: 'Count the low cards', text: 'Try to remember how many small cards have gone. If most of the twos and threes are out, a reactor sitting on 18 or 19 is hard to finish.' },
  { title: 'Fill your own reactor to a safe number', text: 'A reactor on 11 is the easiest to finish: any ten or face card does it. Leave your own on a total the cards still out are unlikely to finish.' },
  { title: 'Leave rivals on easy totals', text: 'A rival’s reactor on 11, or one card short of 21, is an open goal for whoever plays next.' },
  { title: 'Keep a way out', text: 'When your own reactor is easy to finish, build a shared one up to a total that a card in your hand would finish. If you are blamed, you can pass it on there and choose who takes it. It is open to everyone else too.' },
  { title: 'Sometimes take the hit', text: 'Passing a meltdown spends a good card and can start a chain that comes back around. If you have lives to spare, taking one can be the better move.' },
  { title: 'In a team, set each other up', text: 'You can see your teammates’ cards. Leave a rival’s reactor, or your own health silo, on a total that a teammate can finish on their turn, but not one the players before them are likely to.' },
  { title: 'In a team, go for the turn', text: 'A team that loses a player loses a turn every round. Aim at whoever has the fewest lives, and give a life from your health silo to the teammate closest to going out.' },
  { title: 'Use your power card', text: 'You draw a new one as soon as you use it, so saving one gains little. If it does not help this turn, swap a small minus or a skip for something better.' },
  { title: 'Watch for power cards', text: 'With power cards on, a reactor on a low total is not always safe: a double, a blank or an instant 21 can finish it. A reactor on 20 can be finished too, once a minus has brought it down.' },
] as const;

/** What each of the host's settings does, a line under its drawing (figures/kit/cards/settingart.ts). */
export const SETTING_HELP = {
  teams: 'Whether everyone plays alone or in teams of the same size. Each team has its reactors in a line, a health silo, and turns that alternate with the other teams. Teammates see each other’s cards.',
  players: 'How many seats the table has. Each seat runs its own reactor.',
  lives: 'How many times you can be blamed before your reactor is wasted.',
  decks: 'How many 52-card decks go in the shoe. Seven or more players need two.',
  shared: 'How many reactors stand in the middle. Anyone can play on them, and whoever melts one down chooses who is blamed.',
  shoe: 'When the cleared cards go back in: once the draw pile runs out, or at a hidden cut card.',
  cut: 'How many cards are left to draw when the cut card comes up and the shoe is reshuffled. Random puts it in the last 15 to 30%.',
  aces: 'Whether an ace can count 11 as well as 1. You choose as you play it.',
  powers: 'Whether everyone also holds a power card, to play with a card on their turn or swap for another. There are seven kinds: minus, half, double, skip, blank, instant 21 and extra life. The rulebook shows each.',
  end: 'Whether the round ends when the first player runs out of lives, or goes on until one is left.',
  bots: 'How well the bots play. Easy makes mistakes. Medium plays to keep its reactor safe and goes after players low on lives. Hard also keeps a way out: it builds up a shared or a rival’s reactor that a card in its hand can finish, so it can pass a meltdown on. Impossible counts every card played (never your hand or the deck), works out what everyone could be holding, and plays each move forward a few turns before it picks one: who to hit, when to pass a meltdown on, and which core is safe to leave.',
  turn: 'How long you have to play a card. When it runs out, the table plays a random card from your hand.',
  react: 'How long you have to pass a meltdown aimed at you. When it runs out, the meltdown lands on you.',
  chain: 'What a chain reaction costs whoever takes it: one life, or one for every meltdown in the chain.',
  voteShuffle: 'Whether players may vote to reshuffle before the pile runs out. Everyone in the round must agree.',
  playByPlay: 'Whether the table lists every card played. Off, you have to remember the cards to count them.',
} as const;
