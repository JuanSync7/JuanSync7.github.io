import type { Person, TaskEvent } from "../types.ts";
import { approve, type Approve } from "./approve.ts";
import { coffeeOrder, filing, orgChart, wires, type CoffeeOrder, type Filing, type OrgChart, type Wires } from "./assign.ts";
import { introduce, type Introduce } from "./introduce.ts";
import { printer, type Printer } from "./printer.ts";
import { biscuitJar, type BiscuitJar } from "./biscuit_jar.ts";
import { cables, type Cables } from "./cables.ts";
import { coffeeRun, type CoffeeRun } from "./coffee_run.ts";
import { doorCode, type DoorCode } from "./door_code.ts";
import { expenseClaim, type ExpenseClaim } from "./expense_claim.ts";
import { forklift, type Forklift } from "./forklift.ts";
import type { CreateCtx, MiniGame, OnCtx, RoleView, Step, SystemMail } from "./kit.ts";
import { meetingTime, type MeetingTime } from "./meeting_time.ts";
import { parcel, type Parcel } from "./parcel.ts";
import { polishProfile, type PolishProfile } from "./polish_profile.ts";
import { sameAnswer, type SameAnswer } from "./same_answer.ts";
import { sendFile, type SendFile } from "./send_file.ts";
import { startGroup, type StartGroup } from "./start_group.ts";
import { timesheet, type Timesheet } from "./timesheet.ts";
import { waterPlants, type WaterPlants } from "./water_plants.ts";

export type TaskData =
  | Timesheet
  | Approve
  | SendFile
  | DoorCode
  | SameAnswer
  | StartGroup
  | ExpenseClaim
  | PolishProfile
  | CoffeeOrder
  | Filing
  | Wires
  | BiscuitJar
  | CoffeeRun
  | OrgChart
  | Printer
  | Introduce
  | Parcel
  | MeetingTime
  | Forklift
  | WaterPlants
  | Cables;
export type Kind = TaskData["kind"];

/** Every mini-game, by kind. Adding one means a file, a line here and a case in `bound`. */
export const GAMES: { [K in Kind]: MiniGame<Extract<TaskData, { kind: K }>> } = {
  timesheet,
  approve,
  send_file: sendFile,
  door_code: doorCode,
  same_answer: sameAnswer,
  start_group: startGroup,
  expense_claim: expenseClaim,
  polish_profile: polishProfile,
  coffee_order: coffeeOrder,
  filing,
  wires,
  biscuit_jar: biscuitJar,
  coffee_run: coffeeRun,
  org_chart: orgChart,
  printer,
  introduce,
  parcel,
  meeting_time: meetingTime,
  forklift,
  water_plants: waterPlants,
  cables,
};
export const KINDS = Object.keys(GAMES) as Kind[];

/** A task's data with its mini-game's functions already applied to it. */
export interface Bound {
  on(ev: TaskEvent, ctx: OnCtx): { data: TaskData; done: boolean };
  view(role: number, people: Person[]): RoleView;
  hidden(): { role: number; text: string }[];
  next(people: Person[], task: number): Step | null;
  /** The group name this task has asked someone to use, if it has. */
  taken_name(): string | null;
}

function bind<D extends TaskData>(g: MiniGame<D>, d: D): Bound {
  return {
    on: (ev, ctx) => g.on(d, ev, ctx),
    view: (role, people) => g.view(d, role, people),
    hidden: () => g.hidden(d),
    next: (people, task) => g.next(d, people, task),
    taken_name: () => g.taken_name?.(d) ?? null,
  };
}

export function bound(data: TaskData): Bound {
  switch (data.kind) {
    case "timesheet":
      return bind(timesheet, data);
    case "approve":
      return bind(approve, data);
    case "send_file":
      return bind(sendFile, data);
    case "door_code":
      return bind(doorCode, data);
    case "same_answer":
      return bind(sameAnswer, data);
    case "start_group":
      return bind(startGroup, data);
    case "expense_claim":
      return bind(expenseClaim, data);
    case "polish_profile":
      return bind(polishProfile, data);
    case "coffee_order":
      return bind(coffeeOrder, data);
    case "filing":
      return bind(filing, data);
    case "wires":
      return bind(wires, data);
    case "biscuit_jar":
      return bind(biscuitJar, data);
    case "coffee_run":
      return bind(coffeeRun, data);
    case "org_chart":
      return bind(orgChart, data);
    case "printer":
      return bind(printer, data);
    case "introduce":
      return bind(introduce, data);
    case "parcel":
      return bind(parcel, data);
    case "meeting_time":
      return bind(meetingTime, data);
    case "forklift":
      return bind(forklift, data);
    case "water_plants":
      return bind(waterPlants, data);
    case "cables":
      return bind(cables, data);
  }
}

export function createData(kind: Kind, ctx: CreateCtx): { data: TaskData; mails?: SystemMail[] } {
  return GAMES[kind].create(ctx);
}
