// One pair of hands on one phone of Officemania's page: every card of the tray played as a person would,
// from the data the card draws beside its hooks (ui/hooks.mjs), never out of a sentence. The play-through
// (officemania-page.mjs) holds one for the practice phone, and the check of the cards
// (officemania-cards.mjs) one for each phone it plays. It counts what it heard and what it said, for
// whoever holds it to pass rules on. `phone` is the phone's own box and `tick` gives the game its seconds.
import { attr, om } from './hooks.mjs';

/** The hands of one phone: `play(card)`, `tab(name)`, and `count`, what was heard and said so far. */
export function hand({ phone, tick }) {
  const tab = (name) => phone.locator(om(`tab-${name}`)).click();
  /** Lines of a colleague heard with their fact; lines said from a card found in chat with their fact, and without it. */
  const count = { heard: 0, withFact: 0, bare: 0 };
  /** What a colleague last said of one kind (`code`, `staff_no`, `answer`, `plan`, `lane`, `route`, `handover`,
   *  `free`, `way`): the fact their line carries beside its words (`data-fact`), or null. They may have said
   *  other things since, and the same kind of thing for another card: `fits` says which facts are this card's. */
  async function heard(partner, kind, fits = () => true) {
    await tab('chat');
    const facts = await phone.locator(om('post', attr('data-by', partner))).evaluateAll((els) => els.map((e) => (e.dataset.fact ? JSON.parse(e.dataset.fact) : null)));
    await tab('desk');
    const fact = facts.filter((f) => f !== null && f.f === kind && fits(f)).pop() ?? null;
    if (fact) count.heard += 1;
    return fact;
  }
  async function post(text) {
    await tab('chat');
    await phone.locator(om('chat-message')).fill(text);
    await phone.locator(om('chat-send')).click();
    await tab('desk');
  }

  const said = new Set();
  /** A fact's JSON with its keys in one order, so two writings of one fact compare equal. */
  const canon = (json) => {
    const fact = JSON.parse(json);
    return JSON.stringify(Object.keys(fact).sort().map((k) => [k, fact[k]]));
  };
  /** Plays one card of the tray as a person would, from the data the card draws beside its hooks. Returns
   *  whether anything could be done with it. */
  async function play(c) {
    const card = phone.locator(om('task', `[data-task="${c.id}"]`));
    const partner = c.partner;
    const has = (hook, more = '') => card.locator(om(hook, more)).count();
    const press = async (hook, more = '') => {
      const b = card.locator(om(hook, more));
      if ((await b.count()) && (await b.first().isEnabled())) {
        await b.first().click();
        return true;
      }
      return false;
    };
    /** Says the card's line once. The first few times, the line is then looked for in chat with the fact
     *  the button promised (`data-fact`) beside it: that fact is what a bot colleague reads. */
    const sayOnce = async (key = c.id) => {
      if (said.has(key)) return;
      const fact = (await has('say')) ? await card.locator(om('say')).first().getAttribute('data-fact') : null;
      if (!(await press('say'))) return;
      said.add(key);
      if (fact === null || count.withFact + count.bare >= 3) return;
      await tick(200);
      await tab('chat');
      const mine = await phone.locator(om('post', attr('data-by', c.me))).evaluateAll((els) => els.map((e) => e.dataset.fact ?? null));
      await tab('desk');
      if (mine.some((m) => m !== null && canon(m) === canon(fact))) count.withFact += 1;
      else count.bare += 1;
    };
    const type = async (text) => {
      await card.locator(om('typed')).fill(text);
      return press('typed-send');
    };
    switch (c.kind) {
      case 'approve':
        return press('approve');
      case 'timesheet': {
        // Each row says the hours the notes give that day.
        const hours = await card.locator(om('row')).evaluateAll((rows) => rows.map((r) => Number(r.dataset.noted)));
        const more = card.locator(om('more'));
        for (let i = 0; i < hours.length; i++) for (let k = 0; k < hours[i]; k++) await more.nth(i).click();
        return press('numbers-done');
      }
      case 'send_file':
        if (await has('write-mail')) {
          // The card's button says which file goes to which address.
          const file = (await card.locator(om('write-mail')).first().getAttribute('data-file')) ?? '';
          const to = (await card.locator(om('write-mail')).first().getAttribute('data-to')) ?? '';
          // The card's own press opens a new mail; the colleague and the file are still chosen here by hand.
          await press('write-mail');
          await phone.locator(om('mail-to')).selectOption(to);
          await phone.locator(om('mail-file')).selectOption(file);
          await phone.locator(om('mail-send')).click();
          await tab('desk');
          return true;
        }
        if (await has('open-inbox')) {
          await tab('mail');
          const unread = phone.locator(om('mail-unread'));
          for (let n = await unread.count(); n > 0; n--) {
            await unread.first().click();
            await tick(200);
          }
          await tab('desk');
          return true;
        }
        return false;
      case 'introduce': {
        await sayOnce();
        const code = (await heard(partner, 'staff_no'))?.number;
        if (!code || !(await has('typed')) || said.has(c.id + code)) return false;
        said.add(c.id + code);
        return type(code);
      }
      case 'door_code': {
        if (c.says) return sayOnce().then(() => true);
        const code = (await heard(partner, 'code'))?.code;
        if (!code || said.has(c.id + code)) return false;
        said.add(c.id + code);
        return type(code);
      }
      case 'same_answer': {
        if (!(await has('typed'))) return false;
        // The second role of the card is the one asked: it types its answer in chat by hand, so the line
        // carries no fact and the bot colleague reads it as a person's, then it types the same on the card.
        if (!c.lead) {
          if (!said.has(c.id)) {
            said.add(c.id);
            await post('Chess');
          }
          return type('Chess');
        }
        const answer = (await heard(partner, 'answer'))?.text;
        return answer ? type(answer) : false;
      }
      case 'start_group': {
        if (await has('start-group')) {
          const name = (await card.locator(om('start-group')).first().getAttribute('data-group')) ?? '';
          const members = JSON.parse((await card.locator(om('start-group')).first().getAttribute('data-members')) ?? '[]');
          // The card's own press opens a new group; its name and colleagues are still set here by hand.
          await press('start-group');
          await phone.locator(om('group-name')).fill(name);
          for (const address of members) await phone.locator(om('group-member', attr('data-address', address))).locator('input').check();
          await phone.locator(om('group-create')).click();
          await tick(200);
          await phone.locator(om('group-tab', attr('data-name', name))).last().click();
          await phone.locator(om('chat-message')).fill('Welcome. Reply here.');
          await phone.locator(om('chat-send')).click();
          await tab('desk');
          return true;
        }
        if (await has('reply-in-chat')) {
          const name = (await card.locator(om('reply-in-chat')).first().getAttribute('data-group')) ?? '';
          await tab('chat');
          const g = phone.locator(om('group-tab', attr('data-name', name)));
          if (await g.count()) {
            await g.last().click();
            const reply = phone.locator(om('post', attr('data-by', partner))).locator(om('post-reply'));
            if (await reply.count()) {
              await reply.first().click();
              await phone.locator(om('chat-message')).fill('Here.');
              await phone.locator(om('chat-send')).click();
            }
          }
          await tab('desk');
          return true;
        }
        return false;
      }
      case 'expense_claim': {
        // The receipts say the claim; the one receipt that says the same amount is the one to hand in.
        const amount = (await has('receipts')) ? await card.locator(om('receipts')).first().getAttribute('data-claim') : null;
        return Boolean((amount && (await press('receipt', attr('data-amount', amount)))) || (await press('sign')));
      }
      case 'polish_profile':
        return press('pick', ':enabled');
      case 'printer': {
        // The printer's screen says, as data, the engine's name for the key that clears it.
        const fix = await card.locator(om('printer-screen')).first().getAttribute('data-state');
        return Boolean(fix && (await press('printer-key', attr('data-key', fix))));
      }
      case 'coffee_order':
      case 'filing':
      case 'wires':
      case 'org_chart': {
        if (c.says) return sayOnce().then(() => true);
        const plan = await heard(partner, 'plan');
        const rows = card.locator(om('row'));
        const items = await rows.evaluateAll((els) => els.map((e) => e.dataset.item));
        const numberFor = (item) => (plan ? (plan.plan[plan.items.indexOf(item)] ?? null) : null);
        if (!items.some((item) => numberFor(item) !== null)) return false;
        if (c.kind === 'coffee_order') {
          const tray = c.id + JSON.stringify(plan.plan);
          if (said.has(tray)) return false;
          said.add(tray);
          for (let i = 0; i < items.length; i++) for (let k = 0; k < (numberFor(items[i]) ?? 0); k++) await rows.nth(i).locator(om('more')).click();
          return press('numbers-done');
        }
        for (let i = 0; i < items.length; i++) {
          const n = numberFor(items[i]);
          const b = rows.nth(i).locator(om('place', attr('data-slot', String(n))));
          if (n !== null && (await b.count())) await b.click();
        }
        return true;
      }
      case 'biscuit_jar': {
        if (await has('pour')) {
          const tin = await card.locator(om('lane')).evaluateAll((ls) => ls.findIndex((l) => l.dataset.on !== undefined));
          if (!said.has(`${c.id}:${tin}`)) {
            said.add(`${c.id}:${tin}`);
            await press('say');
            await tick(2000);
          }
          return press('pour');
        }
        // The lane a colleague calls is counted from 0, as the lanes' own `data-lane` is.
        const called = await heard(partner, 'lane');
        if (!called) return false;
        await card.locator(om('lane', attr('data-lane', String(called.lane)))).click();
        return true;
      }
      case 'coffee_run': {
        if (c.says) return sayOnce().then(() => true);
        const route = (await heard(partner, 'route'))?.route ?? [];
        const move = route[Number((await card.locator(om('junction')).first().getAttribute('data-at')) ?? 0)];
        return Boolean(move && (await press('drive', attr('data-move', move))));
      }
      case 'parcel': {
        // The first desk books it out; whoever has it says its code once; the next desk types the code heard
        // from the desk the chain marks (`data-holder`), for this parcel and no other (`data-parcel`).
        if (await press('book-out')) return true;
        if (c.says) return sayOnce().then(() => true);
        if (!(await has('typed'))) return false;
        const chain = card.locator(om('parcel')).first();
        const thing = await chain.getAttribute('data-parcel');
        const code = (await heard((await chain.getAttribute('data-holder')) ?? '', 'handover', (f) => f.parcel === thing))?.code;
        if (!code || said.has(c.id + code)) return false;
        said.add(c.id + code);
        return type(code);
      }
      case 'meeting_time': {
        // Says its own free times, then picks the one time every colleague of the diary has said too.
        await sayOnce();
        const diary = card.locator(om('diary')).first();
        const people = JSON.parse((await diary.getAttribute('data-people')) ?? '[]');
        let free = JSON.parse((await diary.getAttribute('data-free')) ?? '[]');
        for (const name of people) {
          // A colleague can hold another diary too: a line counts when it is said to someone of this one.
          const theirs = await heard(name, 'free', (f) => f.to === c.me || people.includes(f.to));
          free = theirs ? free.filter((t) => theirs.times.includes(t)) : [];
        }
        if (free.length !== 1 || (await has('slot', '[data-on]')) || said.has(c.id + free[0])) return false;
        // A time is tried once: picks that differ are cleared, and the same answer from the same lines would differ again.
        said.add(c.id + free[0]);
        return press('slot', attr('data-time', free[0]));
      }
      case 'forklift': {
        if (c.says) {
          // The spotter calls the way, and again when the driver has left it: the fact says how far the
          // forklift had come and the moves still to go, so their sum changes only then.
          const fact = JSON.parse((await card.locator(om('say')).first().getAttribute('data-fact')) ?? 'null');
          return sayOnce(`${c.id}:${fact ? fact.moved + fact.moves.length : ''}`).then(() => true);
        }
        const way = await heard(partner, 'way');
        if (!way) return false;
        const moved = Number((await card.locator(om('moved')).first().getAttribute('data-moved')) ?? 0);
        const move = way.moves[moved - way.moved];
        return Boolean(move && (await press('drive', attr('data-move', move))));
      }
      case 'water_plants': {
        // Each plant still dry says its days on its key: the driest is the one to press.
        const days = await card.locator(om('water')).evaluateAll((els) => els.map((e) => Number(e.dataset.days)));
        return days.length > 0 && press('water', attr('data-days', String(Math.max(...days))));
      }
      case 'cables': {
        if (c.says) return sayOnce().then(() => true);
        // The colleague says the row each device's cable leaves at; this half says the port each row ends in.
        const rows = card.locator(om('row'));
        const items = await rows.evaluateAll((els) => els.map((e) => e.dataset.item));
        const plan = await heard(partner, 'plan', (f) => items.every((item) => f.items.includes(item)));
        if (!plan) return false;
        const ends = JSON.parse((await card.locator(om('cable-ends')).first().getAttribute('data-ends')) ?? '[]');
        for (let i = 0; i < items.length; i++) {
          const port = ends[(plan.plan[plan.items.indexOf(items[i])] ?? 0) - 1];
          const b = rows.nth(i).locator(om('place', attr('data-slot', String(port))));
          if (port !== undefined && (await b.count())) await b.click();
        }
        return true;
      }
      default:
        return false;
    }
  }

  return { play, tab, count };
}
