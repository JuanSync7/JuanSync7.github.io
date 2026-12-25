import { NAMES } from "../config.ts";
import { fullName } from "../staff.ts";
import { alike, freeName, same, type MiniGame } from "./kit.ts";

export interface StartGroup {
  kind: "start_group";
  name: string;
  group: number | null;
  /** The starter's first message in the group, which the others reply under. */
  root: number | null;
  /** Which members (roles 1 and up) have replied in the thread. */
  replied: boolean[];
}

/** A message task: role 0 starts a named group with the other roles, and each replies in its first thread. */
export const startGroup: MiniGame<StartGroup> = {
  kind: "start_group",
  title: "Start a group chat",
  pattern: "message",
  presence: "anywhere",
  surface: "chat",
  // A group is at least two people: with nobody else on the line it cannot be dealt.
  people: (tier, staff) => (staff < 2 ? 0 : Math.min(staff, tier === 3 ? 4 : 3)),
  seconds: (_tier, people) => 15 * people,
  create: ({ people, taken_names, rng }) => ({
    data: {
      kind: "start_group",
      name: freeName(NAMES.groups, taken_names, rng),
      group: null,
      root: null,
      replied: people.slice(1).map(() => false),
    },
  }),
  taken_name: (data) => data.name,
  on(data, ev, { people }) {
    const starter = people[0];
    if (!starter) return same(data);
    if (ev.t === "chat.created" && data.group === null) {
      const g = ev.group;
      const wanted = people.map((p) => p.seat).sort();
      const got = [...g.members].sort();
      const right =
        g.owner === starter.seat && alike(g.name) === alike(data.name) && wanted.length === got.length && wanted.every((s, i) => s === got[i]);
      return right ? { data: { ...data, group: g.id }, done: false } : same(data);
    }
    if (ev.t !== "chat.posted" || ev.post.group !== data.group) return same(data);
    const p = ev.post;
    if (data.root === null) {
      return p.seat === starter.seat && p.parent === null ? { data: { ...data, root: p.id }, done: false } : same(data);
    }
    const role = people.findIndex((x) => x.seat === p.seat);
    if (role < 1 || p.parent !== data.root) return same(data);
    const replied = data.replied.map((r, i) => r || i === role - 1);
    return { data: { ...data, replied }, done: replied.every(Boolean) };
  },
  view(data, role, people) {
    const starter = people[0];
    const others = people.slice(1).map(fullName);
    if (role === 0) {
      return {
        teach: `Start a group called ${data.name} with ${others.join(" and ")}, post a message, and get each to reply under it.`,
        name: data.name,
        members: people.slice(1).map((p) => p.address),
        started: data.group !== null,
        waiting: others.filter((_n, i) => !data.replied[i]),
      };
    }
    return {
      teach: `${starter ? fullName(starter) : "A colleague"} is starting a group called ${data.name}. Reply under their first message.`,
      name: data.name,
      group: data.group,
      replied: data.replied[role - 1] === true,
    };
  },
  hidden: () => [],
  next(data, people) {
    if (data.group === null) {
      return { role: 0, intent: { t: "chat.create", name: data.name, members: people.slice(1).map((p) => p.address) } };
    }
    if (data.root === null) return { role: 0, intent: { t: "chat.post", group: data.group, text: "Hello", parent: null } };
    const waiting = data.replied.findIndex((r) => !r);
    if (waiting < 0) return null;
    return { role: waiting + 1, intent: { t: "chat.post", group: data.group, text: "Here", parent: data.root } };
  },
};
