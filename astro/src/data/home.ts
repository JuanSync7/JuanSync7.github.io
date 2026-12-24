/**
 * Every word on the home page, as data. Components only lay it out, so copy edits never
 * touch markup. The system map's geometry lives in system-map.ts, the repos in repos.ts. The role line
 * and Experience come from profile.ts, generated from the CV, so edit those in the career repo.
 */

import { LIBRARY } from './library';
import { PROFILE } from './profile';

export interface Principle {
  title: string;
  body: string;
}

export interface Case {
  /** The principle (its index in THINKING.principles) this case taught. */
  principle: number;
  title: string;
  noticed: string;
  did: string;
}

export interface Role {
  title: string;
  org: string;
  place?: string;
  summary: string;
  points?: readonly { tag: string; text: string }[];
}


export const HERO = {
  label: 'AI engineer · Reading, UK',
  lead: 'Chip-design rigour,',
  accent: 'applied to AI.',
  body: 'I trained as an ASIC designer and still think in blocks and wires. Now I build the AI platform for a chip-design company, and I hold it to the same standard as silicon.',
  // The one line that names the current employer on the home page. Change it here when that changes.
  now: { role: 'AI engineer', org: 'Aion Silicon' },
  primary: { label: 'See my work', href: '#work' },
  secondary: { label: 'Download CV', href: PROFILE.cv_file },
} as const;

/** The system map's title and lead: the pattern, not one company's setup. */
export const SYSTEM = {
  label: '// 0x00 · the system I build',
  title: 'From individual productivity',
  accent: 'to company-wide intelligence.',
  lead:
    "Governed agents on every engineer's machine, knowledge siloed by project, one gateway for every model, and a ledger that ties each customer requirement to the work and evidence behind it.",
  steps: 'Read it step by step',
} as const;

/** The home page's short case for the vault; the full statement is VAULT_STATEMENT (about.ts), on /about. */
export const VAULT = {
  label: '// 0x01 · the vault',
  title: 'Years of experience used to be the measure.',
  accent: 'Now it’s the vault.',
  definition:
    'An experience vault is an engineer’s own record of every problem solved, decision made and lesson learnt, in a form any AI can use.',
  me: 'I build AI systems that scale with what engineers know, starting with my own.',
  cta: { label: 'Why the vault matters', href: '/about/#vault' },
} as const;

/** The home page's hook for how I think: where the habit comes from, and why it matters with agents. */
export const PATCH = {
  label: '// 0x03 · how I think',
  title: 'You can’t patch silicon.',
  lead: 'Agents now build in hours. That makes the decision before it the part worth getting right.',
  decide: { label: 'decide', who: 'me', steps: 'spec · explore · verify · verify · verify' },
  build: { label: 'build', who: 'agents', step: 'tape-out' },
  close: 'Decide slowly,',
  accent: 'then move fast.',
  cta: { label: 'How I think', href: '/about/#thinking' },
} as const;

export const NAV = [
  { label: 'system', href: '/#system' },
  { label: 'thinking', href: '/#thinking' },
  { label: 'experience', href: '/about/#experience' },
  { label: 'about', href: '/about/' },
  { label: 'work', href: '/#work' },
  { label: 'lab', href: '/lab/' },
  { label: 'anatomy', href: '/anatomy/chip-package/' },
  { label: 'vault', href: '/vault/' },
  // A narrow screen keeps the current page, or the blog when no page is selected.
  // The footer carries every destination.
  { label: 'blog', href: '/blog/' },
] as const;

export const THINKING = {
  label: '// how I think',
  title: 'Decide slowly,',
  accent: 'then move fast.',
  body: 'Before you build is the cheap window. I lay everything out up front (the plan, the workflows, the system) while being wrong still costs an edit, and everyone can see it and push back. Once a project ramps up, every mistake costs more and the team ends up firefighting.',
  principles: [
    { title: "If I can't draw it, I don't understand it.", body: 'A system should be block-diagram-able, and the code should mirror the diagram. When two approaches tie, I pick the one that’s easier to draw.' },
    { title: 'Silence isn’t the absence of problems.', body: 'It’s the absence of reporting. No evidence means unknown, never green, and unknown stays distinct from zero.' },
    { title: 'Swappability over perfection.', body: 'A wrong choice is fine if the module can be replaced. Tight coupling is the real mistake: it turns a wrong choice into a rewrite.' },
    { title: 'Deterministic first, the model for judgement.', body: 'An LLM is a probability machine, so most of a workflow should be plain, testable code. The model takes the judgement calls, and security is enforced outside it.' },
    { title: 'Done is a green gate, not a report.', body: 'Work counts when the check passes. A test only counts once I’ve seen it fail, and a pass over zero items is a failure.' },
    { title: 'Lessons should travel.', body: 'What one project learns becomes a rule every agent loads, and every new project starts from the last one’s blueprint: cut what you don’t need, change what differs, add what’s missing.' },
  ] satisfies readonly Principle[],
  ready: {
    title: 'A design is ready to build when…',
    note: 'my four-point check',
    points: [
      'It has a clear, simple end goal.',
      'There’s a feedback loop from the output back to the input.',
      'It solves a real problem, ideally several.',
      'It can be described as a system without naming the code or the components, so I can swap them later.',
    ],
  },
  lessons: {
    title: 'What chip design taught me about AI systems',
    note: 'in silicon → in AI systems',
    rows: [
      ['Modules with typed ports', 'Schemas and typed fields before any code'],
      ['Architecture exploration before RTL', 'Lay the whole project out before building any of it'],
      ['A block with no regression results isn’t passing', 'A task with no evidence is unknown, never green'],
      ['A golden reference model', 'An independent ground truth behind every eval and grader'],
      ['Re-verify after a netlist change', 'Evidence hashed to its inputs: change one, re-check everything downstream'],
      ['A derivative chip starts from the last flow', 'Every project starts from a template, and its lessons go back in'],
    ] as const,
  },
  stack: ['Claude Code', 'MCP', 'LangGraph', 'AWS Bedrock', 'Knowledge Bases', 'LiteLLM', 'Open WebUI', 'vLLM', 'OpenTelemetry'],
  domain: ['SystemVerilog', 'RISC-V RVV', 'DFT', 'VC SpyGlass', 'Verdi / VCS', 'Slurm'],
} as const;

export const CASES = {
  label: '// problems, reasoned through',
  title: 'The obvious fix is usually wrong.',
  body: 'Three problems from the last year, and what changed once I looked past the first answer.',
  items: [
    {
      principle: 1,
      title: 'An agent that keeps its own ledger',
      noticed: 'Hashing every record, like a blockchain, proves nothing was changed after it was written. It doesn’t prove the record was true. And one writer checking itself is the opposite of what makes a blockchain trustworthy.',
      did: 'Designed Jarvis around independent checkers and a mirror of the ledger the writer can’t rewrite. Work done outside the system gets recorded, but it can’t turn a task green until it’s checked inside.',
    },
    {
      principle: 4,
      title: 'RAG answers that weren’t good enough',
      noticed: 'The instinct is to blame the model. Measuring first showed 18% of the corpus had silently converted to empty text, and the reranker added to improve results was cutting nDCG by 39%.',
      did: 'Fixed the conversion and made it provable, which became doc2md’s lossless gate. From then on, a change stayed only if the benchmark backed it.',
    },
    {
      principle: 3,
      title: 'Coding agents next to customer IP',
      noticed: 'Rules written into a prompt aren’t controls. A model can be talked out of an instruction; a hook outside the model can’t be.',
      did: 'Enforced the policy outside the model: IT-managed rules users can’t override, hooks that block secrets, every action logged per person. Then wrote down what isn’t covered yet, so IT never claims more than the system delivers.',
    },
  ] satisfies readonly Case[],
} as const;

export const EXPERIENCE = {
  label: '// 0x02 · what I do',
  title: 'Forward-deployed, in-house.',
  roles: PROFILE.experience.map(({ title, org, place, summary, points }): Role => ({
    title,
    org,
    ...(place ? { place } : {}),
    summary,
    ...(points ? { points } : {}),
  })),
} as const;

/** The landing's view of what I do: one short line per area and the repo that backs it (`repo` names a
 *  REPOS item; null when the evidence is private work with no repo). The full text of each area stays
 *  in profile.json and is read on /about. `tag` matches a profile point. */
export const EXPERIENCE_TILES = [
  { kind: 'adoption', repo: 'claude-code-linux-setup', tag: 'adoption & governance', title: 'Claude Code, company-wide', caption: 'About 100 engineers use it daily, under a policy IT owns and users cannot override.' },
  { kind: 'knowledge', repo: 'doc2md', tag: 'knowledge', title: 'Company knowledge', caption: 'One company-wide base on AWS Bedrock, plus a private one per customer project.' },
  { kind: 'measurement', repo: 'doc2md', tag: 'measurement', title: 'Measured first', caption: 'Found a reranker cutting nDCG by 39%, before anyone shipped it.' },
  { kind: 'agents', repo: 'project-keel', tag: 'agents', title: 'Agentic delivery', caption: 'Owned tasks with typed inputs and outputs, traced to the customer requirement.' },
  { kind: 'platform', repo: 'bedrock-platform', tag: 'platform', title: 'One gateway', caption: 'Every team reaches any model, Bedrock or self-hosted, through one LiteLLM API.' },
  { kind: 'visibility', repo: null, tag: 'visibility', title: 'Compute & licence dashboard', caption: '3.3M Slurm jobs and 1,300+ licence features in one view, so management can see memory waste and judge licence use.' },
] as const;


export const OFF_HOURS = {
  title: 'Hobbies',
  items: ['ultimate frisbee', 'badminton', 'swimming', 'piano', 'travelling'],
} as const;

export const CONTACT_SECTION = {
  title: 'Let’s build',
  accent: 'something.',
  body: 'Open to senior AI-platform roles, founding-engineer and co-founder conversations, and forward-deployed work. Happy to talk agentic systems, LLM platforms, or getting AI past an IT security review.',
} as const;

/** One row of a header menu: where it goes and a plain line on what is there. */
export interface HeaderMenuItem {
  readonly label: string;
  readonly href: string;
  readonly note: string;
}

/** A page in the header. Its own address stays a real link; a `menu` adds a panel of further pages under it. */
export interface HeaderLink {
  readonly label: string;
  readonly href: string;
  readonly menu?: readonly HeaderMenuItem[];
}

/** The header carries the pages; the footer carries every destination, grouped. */
export const HEADER_LINKS: readonly HeaderLink[] = [
  { label: 'About', href: '/about/' },
  { label: 'Work', href: '/#work' },
  { label: 'Blog', href: '/blog/' },
  {
    label: LIBRARY.label,
    href: LIBRARY.href,
    menu: [
      { label: 'Library', href: LIBRARY.href, note: 'Every post and guide on one shelf.' },
      { label: 'Lessons', href: LIBRARY.lessons, note: 'What each piece of work taught me, by category.' },
      { label: 'Field guides', href: LIBRARY.articles, note: 'Long explainers on inference, silicon and agents.' },
      { label: 'Playbooks', href: '/playbooks/', note: 'How the agents I work with do each kind of work.' },
    ],
  },
  { label: 'Lab', href: '/lab/' },
  { label: 'Games', href: '/games/' },
  { label: 'Vault', href: '/vault/' },
];
