import { awards } from "./awards.ts";
import { CONFIG } from "./config.ts";
import { employeeOfTheYear, peopleOf, person, trayOf, type Game, type News } from "./game.ts";
import { bound, GAMES, KINDS } from "./minigames/index.ts";
import type { Person, SeatId } from "./types.ts";

/** The pause between quarters still to run, or null when there is none: the game clears the review's end when it is over. */
function reviewLeft(g: Game): number | null {
  return g.review_ends_at !== null ? Math.max(0, g.review_ends_at - g.clock) : null;
}

function staffCard(p: Person) {
  return { first: p.first, last: p.last, title: p.title, desk: p.desk, address: p.address };
}

/** One line of the office news as the office screen may carry it: the people by name. */
function newsOf(g: Game, n: News) {
  if (!("seats" in n)) return n;
  const { seats, ...rest } = n;
  return { ...rest, names: seats.flatMap((s) => ((p) => (p ? [`${p.first} ${p.last}`] : []))(person(g, s))) };
}

function meter(g: Game) {
  const q = g.quarter;
  if (!q) return null;
  const span = q.ends_at - q.started_at;
  const elapsed = Math.min(span, Math.max(0, g.clock - q.started_at));
  return {
    quarter: q.index + 1,
    target: q.target,
    delivered: q.delivered,
    /** Where the staff should be by now to meet the target. */
    pace: Math.round((q.target * elapsed) / span),
    ms_left: Math.max(0, q.ends_at - g.clock),
  };
}

/** What one phone is sent: its own tray, mail and groups. Nothing of another seat's leaves the host. */
export function seatView(g: Game, seat: SeatId) {
  const me = person(g, seat);
  if (!me) return null;
  const groups = g.groups.filter((x) => x.members.includes(seat));
  const nameOf = (s: SeatId) => {
    const p = person(g, s);
    return p ? `${p.first} ${p.last}` : "someone";
  };
  return {
    phase: g.phase,
    outcome: g.outcome,
    company: g.company,
    /** The game's clock, so a phone can count down to a time a task names. */
    clock: g.clock,
    me: { ...staffCard(me), staff_no: me.staff_no },
    /** At the ending: the awards this person shares in, and who the employee of the year is. */
    ending:
      g.phase === "ended"
        ? {
            awards: awards(g).filter((a) => a.names.includes(`${me.first} ${me.last}`)).map((a) => ({ title: a.title, why: a.why })),
            employee: ((p) => (p ? `${p.first} ${p.last}` : null))(employeeOfTheYear(g)),
          }
        : null,
    staff: g.people.map(staffCard),
    meter: meter(g),
    strikes: g.strikes,
    credit: g.settings.icebreaker ? null : (g.credit[seat] ?? 0),
    /** How this person's last task closed, for a few seconds after it did. */
    told: (() => {
      const t = g.told[seat];
      return t && g.clock - t.at < CONFIG.told_seconds * 1000 ? { line: t.line, good: t.good } : null;
    })(),
    tray: trayOf(g, seat).map((t) => ({
      id: t.id,
      kind: t.kind,
      title: GAMES[t.kind].title,
      surface: t.surface,
      presence: t.presence,
      with: peopleOf(g, t).filter((p) => p.seat !== seat).map((p) => `${p.first} ${p.last}`),
      value: t.value,
      credit: t.credit,
      ms_left: t.deadline === null ? null : Math.max(0, t.deadline - g.clock),
      opened_at: t.opened_at,
      /** How long the task should take. A bot paces itself by it. */
      seconds: t.seconds,
      role: t.seats.indexOf(seat),
      /** True when the step that moves a shared task on is this seat's. It names nobody's secret, only whose turn. */
      your_move: t.seats.length > 1 && bound(t.data).next(peopleOf(g, t), t.id)?.role === t.seats.indexOf(seat),
      view: bound(t.data).view(t.seats.indexOf(seat), peopleOf(g, t)),
    })),
    inbox: g.mail.filter((m) => m.to === me.address),
    sent: g.mail.filter((m) => m.from === me.address),
    groups: groups.map((x) => ({
      id: x.id,
      name: x.name,
      members: x.members.map(nameOf),
      posts: g.posts.filter((p) => p.group === x.id).map((p) => ({ id: p.id, by: nameOf(p.seat), text: p.text, parent: p.parent, at: p.at, ...(p.fact ? { fact: p.fact } : {}) })),
    })),
    reviews: g.reviews,
    /** How long the pause between quarters still has to run. */
    review_ms_left: reviewLeft(g),
  };
}

/** What the office screen shows. Made-up people only, until the ending. */
export function officeView(g: Game) {
  const award = employeeOfTheYear(g);
  return {
    phase: g.phase,
    outcome: g.outcome,
    company: g.company,
    settings: g.settings,
    desks: g.people.map((p) => ({ ...staffCard(p), connected: p.connected })),
    meter: meter(g),
    strikes: g.strikes,
    ticker: g.ticker,
    /** The same lines with what each says as data. A line names its people by their made-up names, never by seat. */
    news: g.news.map((n, i) => ({ line: g.ticker[i] ?? "", ...newsOf(g, n) })),
    reviews: g.reviews,
    /** How long the pause between quarters still has to run. */
    review_ms_left: reviewLeft(g),
    selfish: g.phase === "quarter" ? null : g.people.map((p) => ({ name: `${p.first} ${p.last}`, done: g.selfish_done[p.seat] ?? 0 })),
    /** Shown at the ending only, and never in icebreaker mode. */
    credit:
      g.phase === "ended" && !g.settings.icebreaker
        ? g.people.map((p) => ({ name: `${p.first} ${p.last}`, credit: g.credit[p.seat] ?? 0 })).sort((a, b) => b.credit - a.credit)
        : null,
    finished: g.finished,
    /** The same counts under the names the cards carried, the most finished first. */
    work: KINDS.map((kind) => ({ title: GAMES[kind].title, n: g.finished[kind] ?? 0 }))
      .filter((w) => w.n > 0)
      .sort((a, b) => b.n - a.n || a.title.localeCompare(b.title)),
    /** On the first day: how many introductions are still open, of how many. */
    first_day: g.phase === "first_day" ? { open: g.tasks.length, of: g.introductions, ms_left: Math.max(0, (g.first_day_ends_at ?? g.clock) - g.clock) } : null,
    award: award ? `${award.first} ${award.last}` : null,
    awards: awards(g),
  };
}

export type SeatView = NonNullable<ReturnType<typeof seatView>>;
export type OfficeView = ReturnType<typeof officeView>;
