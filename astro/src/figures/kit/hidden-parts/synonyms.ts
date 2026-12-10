// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.

/** Words a search widens to, as data: each group holds words a source may use for one thing a part can
 *  stand for. A query word in a group also finds the parts labelled with any other word of it (worth a little
 *  less than its own word). Add a group, or a word to one, when a search for an honest concept found nothing;
 *  never to point a word at a part it does not depict. Words are matched by their stems (words.ts). */
export const SYNONYMS: readonly (readonly string[])[] = [
  ['ticket', 'issue', 'case', 'request', 'work item'],
  ['test', 'check', 'verify', 'verification', 'validate', 'assertion', 'test result'],
  ['deny', 'block', 'reject', 'refuse', 'forbid'],
  ['log', 'journal', 'ledger', 'audit trail', 'history', 'event log'],
  ['simulator', 'emulator', 'reference model', 'golden model', 'oracle'],
  ['message', 'event', 'notification', 'packet'],
  ['document', 'file', 'page', 'doc', 'note'],
  ['database', 'store', 'storage', 'repository', 'persistence'],
  ['user', 'person', 'human', 'member', 'customer', 'asker'],
  ['agent', 'assistant', 'bot', 'worker'],
  ['rule', 'policy', 'constraint', 'guard'],
  ['hook', 'interceptor', 'middleware', 'checkpoint'],
  ['chip', 'die', 'silicon', 'ASIC', 'processor', 'NPU', 'accelerator'],
  ['board', 'card', 'PCB', 'circuit board'],
  ['FPGA', 'programmable logic', 'gateware', 'bitstream'],
  ['terminal', 'console', 'shell', 'CLI', 'command line'],
  ['command', 'call', 'invocation'],
  ['index', 'search', 'retrieval', 'lookup'],
  ['cost', 'price', 'spend', 'budget'],
  ['metric', 'measurement', 'score', 'reading'],
  ['config', 'settings', 'configuration'],
  ['memory', 'cache', 'context'],
  ['firmware', 'embedded', 'microcontroller'],
  ['CI', 'build', 'test runner'],
];
