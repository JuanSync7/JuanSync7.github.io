import { CONFIG } from "../config.ts";
import { pick } from "../rng.ts";
import { fullName } from "../staff.ts";
import { alike, same, type MiniGame } from "./kit.ts";

export interface SameAnswer {
  kind: "same_answer";
  topic: string;
  /** What role 0 (who asks) and role 1 (who it is about) have typed. */
  answers: [string | null, string | null];
  /** The last pair that did not match, shown to both so they can settle it. */
  mismatch: [string, string] | null;
}

/** Two people talk, then type the same answer about one of them. */
export const sameAnswer: MiniGame<SameAnswer> = {
  kind: "same_answer",
  title: "Get to know a colleague",
  pattern: "same_answer",
  presence: "anywhere",
  surface: "tasks",
  people: () => 2,
  seconds: () => 40,
  create: ({ topics, rng }) => ({
    data: { kind: "same_answer", topic: pick(rng, topics), answers: [null, null], mismatch: null },
  }),
  on(data, ev) {
    if (ev.t !== "act" || ev.action.a !== "answer" || (ev.role !== 0 && ev.role !== 1)) return same(data);
    const text = ev.action.text.trim().slice(0, CONFIG.answer_length);
    if (alike(text) === "") return same(data);
    const answers: SameAnswer["answers"] = [data.answers[0], data.answers[1]];
    answers[ev.role] = text;
    const [a, b] = answers;
    if (a === null || b === null) return { data: { ...data, answers }, done: false };
    if (alike(a) === alike(b)) return { data: { ...data, answers, mismatch: null }, done: true };
    return { data: { ...data, answers: [null, null], mismatch: [a, b] }, done: false };
  },
  view(data, role, people) {
    const [asker, subject] = people;
    const about = subject ? fullName(subject) : "your colleague";
    return {
      teach:
        role === 0
          ? `Ask ${about} about ${data.topic}. Then you both type the same answer.`
          : `Tell ${asker ? fullName(asker) : "your colleague"} about ${data.topic}. Then you both type the same answer.`,
      topic: data.topic,
      typed: data.answers[role] !== null,
      mismatch: data.mismatch,
    };
  },
  hidden: () => [],
  next(data, _people, task) {
    const role = data.answers[0] === null ? 0 : 1;
    return { role, intent: { t: "act", task, action: { a: "answer", text: "Walking" } } };
  },
};
