import { NAMES } from "../config.ts";
import { shuffled } from "../rng.ts";
import { fullName } from "../staff.ts";
import { same, type MiniGame } from "./kit.ts";

export interface SendFile {
  kind: "send_file";
  file: string;
  /** The files in the sender's picker, the right one among them. */
  files: string[];
  /** The mail that carried the right file to the right person, once sent. */
  mail: number | null;
}

/** A message task: role 0 mails the right file to role 1, who opens it. */
export const sendFile: MiniGame<SendFile> = {
  kind: "send_file",
  title: "Send a file",
  pattern: "message",
  presence: "anywhere",
  surface: "mail",
  people: () => 2,
  seconds: (tier) => 20 + 5 * tier,
  create({ tier, rng }) {
    const files = shuffled(rng, NAMES.files).slice(0, 2 + tier);
    return { data: { kind: "send_file", file: files[0] as string, files: shuffled(rng, files), mail: null } };
  },
  on(data, ev, { people }) {
    const [sender, receiver] = people;
    if (!sender || !receiver) return same(data);
    if (ev.t === "mail.sent" && data.mail === null) {
      const m = ev.mail;
      const right = m.from === sender.address && m.to === receiver.address && m.attachment === data.file;
      return right ? { data: { ...data, mail: m.id }, done: false } : same(data);
    }
    if (ev.t === "mail.opened" && ev.mail.id === data.mail && ev.seat === receiver.seat) return { data, done: true };
    return same(data);
  },
  view(data, role, people) {
    const [sender, receiver] = people;
    if (role === 0) {
      return {
        teach: `Mail the ${data.file} to ${receiver ? fullName(receiver) : "your colleague"}.`,
        file: data.file,
        files: data.files,
        to: receiver?.address,
        sent: data.mail !== null,
      };
    }
    return {
      teach: `${sender ? fullName(sender) : "A colleague"} is mailing you the ${data.file}. Open it in your mail when it arrives.`,
      file: data.file,
      arrived: data.mail,
    };
  },
  hidden: () => [],
  next(data, people) {
    const receiver = people[1];
    if (!receiver) return null;
    if (data.mail === null) {
      const intent = { t: "mail.send", to: receiver.address, subject: data.file, body: "", attachment: data.file } as const;
      return { role: 0, intent };
    }
    return { role: 1, intent: { t: "mail.open", mail: data.mail } };
  },
};
