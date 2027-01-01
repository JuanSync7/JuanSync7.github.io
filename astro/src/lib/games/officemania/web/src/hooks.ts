/**
 * The names a check finds a control or a region by: each is drawn as `data-om="<name>"`. A name says what the
 * thing is for, never what it says, so the words on it are free to change. No screen is in this module, and no
 * word a player reads. A screen names a key (`H.open_office`); a browser check names the value
 * (`om("open-office")` of `scripts/om.cjs`). `test/hooks.test.ts` holds both sides to this table.
 *
 * Beside a hook, a screen says what it shows as plain data (`data-*`), named here with the hook. A check reads
 * that data and never the words. This module imports nothing, so a page in another repository can take it whole.
 */
export const HOOK = {
  // The start page.
  home: "home",
  join_code: "join-code",
  join: "join",
  open_practice: "open-practice",
  open_table: "open-table",
  open_host: "open-host",
  // The screen that opens an office for phones.
  take_back: "take-back",
  try_again: "try-again",
  // Carries `data-retry-seconds`: how long until the screen tries again.
  host_lost: "host-lost",
  // The office screen. It carries `data-phase`, the engine's name for where the year is.
  office: "office",
  // Carries `data-code`.
  office_code: "office-code",
  add_bot: "add-bot",
  remove_bot: "remove-bot",
  // The settings. A choice carries `data-setting`, the engine's name for what it sets; a kind of task carries
  // `data-pattern`; a question's remove button carries `data-topic`.
  setting: "setting",
  first_day: "first-day",
  selfish: "selfish",
  icebreaker: "icebreaker",
  kind: "kind",
  topic_remove: "topic-remove",
  topic_new: "topic-new",
  topic_add: "topic-add",
  open_office: "open-office",
  // Carries `data-desk`, `data-name` and, when its phone is away, `data-away`.
  desk: "desk",
  news: "news",
  // One line of the office news. It carries `data-kind` (`first_day`, `met`, `delivered`, `out_of_time`,
  // `quarter`) and what that kind has of `data-task`, `data-names` (a JSON list), `data-value`, `data-cost`,
  // `data-quarter` and `data-met`.
  news_line: "news-line",
  // The ending, on the office screen and on a phone. It carries `data-outcome`.
  ending: "ending",
  award: "award",
  again: "again",
  open_new: "open-new",
  // The CEO meter, on the office screen and on a phone. It carries `data-quarter`, `data-delivered`,
  // `data-target` and `data-ms-left`, and `data-ahead` (`true` or `false`): whether it is at or past where the
  // office should be by now.
  meter: "meter",
  time_left: "time-left",
  // A phone. Once it has a view it carries `data-phase`, as the office screen does.
  phone: "phone",
  // Carries `data-name`.
  phone_name: "phone-name",
  back: "back",
  // Why the office refused the last tap, in `data-why`.
  refusal: "refusal",
  tabs: "tabs",
  tab_desk: "tab-desk",
  tab_mail: "tab-mail",
  tab_chat: "tab-chat",
  tab_staff: "tab-staff",
  // What a screen reader is told as it happens: a task landing on the desk, the year moving on. It carries
  // `data-said` (a count that goes up each time it says something new), `data-tasks` (a JSON list of the ids of
  // the tasks it last said) and `data-phase` (the phase it last said, with the quarter's number in a quarter:
  // `quarter 2`, `ended`).
  heard: "heard",
  welcome: "welcome",
  told: "told",
  waiting: "waiting",
  // Mail. The two mailboxes are a group of tabs.
  mail_boxes: "mail-boxes",
  mail_inbox: "mail-inbox",
  mail_sent: "mail-sent",
  mail_unread: "mail-unread",
  mail_open: "mail-open",
  mail_to: "mail-to",
  mail_subject: "mail-subject",
  mail_file: "mail-file",
  mail_send: "mail-send",
  // Chat. The groups are a group of tabs. A group's tab carries `data-group` (its id) and `data-name`.
  group_tabs: "group-tabs",
  group_tab: "group-tab",
  show_earlier: "show-earlier",
  // A line in chat. It carries `data-post` (its id), `data-by` and, when the line has one, `data-fact`: what
  // the line says, as the JSON of a `Fact` of `src/engine/facts.ts`.
  post: "post",
  post_by: "post-by",
  post_reply: "post-reply",
  chat_message: "chat-message",
  chat_send: "chat-send",
  group_name: "group-name",
  // Carries `data-address`.
  group_member: "group-member",
  group_create: "group-create",
  // A task card. It carries `data-task`, `data-kind`, `data-role` and `data-with`.
  task: "task",
  task_title: "task-title",
  // Carries `data-fact`: what pressing it says in chat, as the JSON of a `Fact`.
  say: "say",
  approve: "approve",
  // Carries `data-file` and `data-to`, the address the file goes to.
  write_mail: "write-mail",
  open_inbox: "open-inbox",
  // Carries `data-number`.
  own_number: "own-number",
  // Carries `data-code`.
  known_code: "known-code",
  typed: "typed",
  typed_send: "typed-send",
  // Both carry `data-group`, the group's name. The first also carries `data-members`, a JSON list of addresses.
  start_group: "start-group",
  reply_in_chat: "reply-in-chat",
  // The receipts carry `data-claim`; each receipt carries `data-amount`.
  receipts: "receipts",
  receipt: "receipt",
  sign: "sign",
  pick: "pick",
  // Carries `data-state`: the control that clears what the printer says.
  printer_screen: "printer-screen",
  // Carries `data-key`.
  printer_key: "printer-key",
  // Carries `data-item`, and on a timesheet `data-noted`: the hours the notes give that day.
  row: "row",
  row_label: "row-label",
  less: "less",
  more: "more",
  numbers_done: "numbers-done",
  // Carries `data-slot`.
  place: "place",
  pour: "pour",
  // Carries `data-lane`, counted from 0, and `data-on` where the tin or the jar is.
  lane: "lane",
  // Carries `data-at`, counted from 0.
  junction: "junction",
  // Carries `data-move`: a turn of the coffee run, or a move of the forklift.
  drive: "drive",
  // A parcel's chain. It carries `data-parcel` (what is in it) and `data-holder` (who has it now).
  parcel: "parcel",
  book_out: "book-out",
  // A diary. It carries `data-free`, a JSON list of its own free times, and `data-people`, a JSON list of the
  // colleagues who have the other diaries. A time that can be picked carries `data-time`, and `data-on` once it is this person's pick.
  diary: "diary",
  slot: "slot",
  // The stock room, on the spotter's card. It carries `data-side`, `data-at`, `data-bay` and `data-crates` (a
  // JSON list): squares counted from 0 along each row from the top left.
  floor: "floor",
  // The forklift's count, on both cards. It carries `data-moved` and `data-bumps`.
  moved: "moved",
  // Carries `data-days`: how long the plant has been dry.
  water: "water",
  // A half of the cables. The first carries `data-rows` (a JSON list: the row each device's cable leaves at, in
  // the order of the devices). The second carries `data-ends` (a JSON list: the port each row ends in). Both from 1.
  cable_rows: "cable-rows",
  cable_ends: "cable-ends",
} as const;

export type Hook = (typeof HOOK)[keyof typeof HOOK];
