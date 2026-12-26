import { CONFIG } from "../config.ts";
import { int, shuffled } from "../rng.ts";
import { fullName } from "../staff.ts";
import { same, type MiniGame } from "./kit.ts";

export interface ExpenseClaim {
  kind: "expense_claim";
  amount: number;
  /** The amounts on the receipts role 0 chooses from. One equals `amount`. */
  receipts: number[];
  /** Whose turn it is: role 0 claims, the middle roles sign, the last role pays. */
  step: number;
  steps: number;
}

const STEP_SECONDS = 15;

/** A chain: each step opens only when the one before has closed. */
export const expenseClaim: MiniGame<ExpenseClaim> = {
  kind: "expense_claim",
  title: "Sign off an expense claim",
  pattern: "chain",
  presence: "anywhere",
  surface: "tasks",
  people(tier, staff) {
    const most = Math.min(CONFIG.chain.max_people, Math.max(CONFIG.chain.min_people, Math.floor(staff / 2)));
    return Math.min(most, tier + 1);
  },
  seconds: (_tier, people) => STEP_SECONDS * people,
  create({ people, rng }) {
    const amount = 20 + int(rng, 180);
    const receipts = shuffled(rng, [amount, amount + 1 + int(rng, 30), Math.max(1, amount - 1 - int(rng, 15))]);
    return { data: { kind: "expense_claim", amount, receipts, step: 0, steps: people.length } };
  },
  on(data, ev) {
    if (ev.t !== "act" || ev.role !== data.step) return same(data);
    const first = data.step === 0;
    const right = first
      ? ev.action.a === "claim" && data.receipts[ev.action.receipt] === data.amount
      : ev.action.a === "sign";
    if (!right) return same(data);
    const step = data.step + 1;
    return { data: { ...data, step }, done: step === data.steps };
  },
  view(data, role, people) {
    const name = (i: number) => {
      const p = people[i];
      return p ? fullName(p) : "a colleague";
    };
    const turn = data.step === role;
    let teach: string;
    if (!turn) teach = `The claim is with ${name(data.step)}. ${role > data.step ? "Your part comes later." : "Your part is done."}`;
    else if (role === 0) teach = `Claim ${data.amount}: pick the receipt that matches. It goes to ${name(1)} next.`;
    else if (role === data.steps - 1) teach = `Pay ${name(0)}'s claim.`;
    else teach = `Sign ${name(0)}'s claim. It goes to ${name(role + 1)} next.`;
    return {
      teach,
      turn,
      /** Whose turn it is, by role. A card of a higher role has its part still to come, and one of a lower role is done. */
      step: data.step,
      with: name(data.step),
      next: data.step + 1 < data.steps ? name(data.step + 1) : null,
      // The claim's contents are shown only to whoever holds it now.
      ...(turn && role === 0 ? { amount: data.amount, receipts: data.receipts } : {}),
    };
  },
  hidden: () => [],
  next(data, _people, task) {
    if (data.step >= data.steps) return null;
    const action = data.step === 0 ? ({ a: "claim", receipt: data.receipts.indexOf(data.amount) } as const) : ({ a: "sign" } as const);
    return { role: data.step, intent: { t: "act", task, action } };
  },
};
