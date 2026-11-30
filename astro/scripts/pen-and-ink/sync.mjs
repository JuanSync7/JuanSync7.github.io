// Bring the pen-and-ink playbook in from its one source, the experience vault's Playbooks/pen_and_ink: its SKILL,
// RULES, LOOK and kernel index into .claude/skills/pen-and-ink, and its kernel, check and worked card into this
// folder, where npm run pen-and-ink bakes the lab's plate. tokens.py, plate.py and build.sh are the site's own and
// never synced.
//   npm run pen-and-ink:sync -- <vault>          copy
//   npm run pen-and-ink:sync -- <vault> --check  fail if any copy differs from the vault
import { syncPlaybook } from '../playbooks/sync.mjs';

const docs = [
  ['SKILL.md', 'SKILL.md'],
  ['RULES.md', 'references/rules.md'],
  ['LOOK.md', 'references/look.md'],
  ['kernel/INDEX.md', 'references/kernel.md'],
];
const code = [
  'kernel/__init__.py',
  'kernel/detail.py',
  'kernel/geom.py',
  'kernel/iso.py',
  'kernel/palette.json',
  'kernel/scene.py',
  'kernel/shade.py',
  'checks/check_ink.py',
  'examples/gpu_card.py',
];
syncPlaybook({ name: 'pen-and-ink', playbook: 'pen_and_ink', skill: '.claude/skills/pen-and-ink', files: docs });
syncPlaybook({
  name: 'pen-and-ink code',
  playbook: 'pen_and_ink',
  skill: 'astro/scripts/pen-and-ink',
  files: code.map((f) => [f, f]),
});
