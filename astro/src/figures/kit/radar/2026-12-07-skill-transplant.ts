import { composed } from '../hiddencompose';
import type { Spec } from '../hidden-parts/index.ts';

/** Skill Transplant (radar, 7 December 2026): takes a stranger's agent skill in without ever installing it. The
 *  foreign folder waits in quarantine and is scanned by plain rules; a first reader with no shell reads it as
 *  quoted data and writes a method card; a second reader sees only the card and writes a native copy; an
 *  eval gate compares no skill, the original and the copy. The wall between the two readers is the clean
 *  room of the 1980s BIOS clones, which is why the signature is a glove box: a sealed chamber with a tray
 *  that carries only the card from one hatch to the other.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

const spec: Spec = {
  id: '2026-12-07-skill-transplant',
  day: '2026-12-07',
  source: 'repo: Skill Transplant, a skill that takes a foreign agent skill in without installing it: scanned in quarantine, read by one pass, rewritten natively by a second that never sees the original', // prettier-ignore
  concepts: [
    {
      concept: 'quarantine',
      why: 'the foreign skill waits in a folder outside every skills directory',
      parts: ['foreign'],
    },
    {
      concept: 'scanner',
      why: 'plain rules scan the folder and mark each finding BLOCK, REVIEW or INFO',
      parts: ['scan'],
    },
    {
      concept: 'clean room',
      why: 'a first reader and a second are kept apart by a wall, only a method card passes',
      parts: ['wall'],
    },
    {
      concept: 'native copy',
      why: 'the second reader writes a copy for this machine, this agent and these paths',
      parts: ['native'],
    },
    {
      concept: 'eval gate',
      why: 'no skill, the original and the copy are compared on the same tasks',
      parts: ['original', 'copy'],
    },
  ],
  floor: 2.4,
  parts: [
    { id: 'shelf', part: 'workbench', at: [1.2, 0.5], role: 'host', means: 'the eval bench' },
    {
      id: 'foreign',
      part: 'cube',
      at: [0.45, 0.5],
      on: 'shelf.top',
      means: 'the stranger’s skill in its quarantine folder, never installed',
    },
    { id: 'original', part: 'skill-gauge', at: [1.1, 0.5], on: 'shelf.top', means: 'the eval gate on the original skill' }, // prettier-ignore
    { id: 'copy', part: 'skill-gauge', at: [1.85, 0.5], on: 'shelf.top', means: 'the eval gate on the native copy' }, // prettier-ignore
    { id: 'bench', part: 'table', at: [1.2, 1.6], params: { w: 2.2, d: 0.7 }, role: 'host', means: 'the transplant bench' }, // prettier-ignore
    { id: 'scan', part: 'check-terminal', at: [0.36, 1.6], on: 'bench.top', means: 'the scanner of plain rules that marks each finding' }, // prettier-ignore
    { id: 'wall', part: 'glove-box', at: [1.2, 1.6], on: 'bench.top', means: 'the clean room: only the method card passes from one reader to the other' }, // prettier-ignore
    { id: 'native', part: 'laptop', at: [2.05, 1.6], on: 'bench.top', means: 'the native copy, written for this machine and this agent' }, // prettier-ignore
  ],
  hot: 'wall.card',
  signature: { part: 'wall', noun: 'quarantine' },
  motion: {
    cycle: 5,
    says: 'the method card rides the tray through the wall from the first reader to the second, and the original’s card jams on its gauge while the copy’s goes through', // prettier-ignore
    tracks: [
      {
        mover: 'wall.tray',
        channel: 'moveX',
        keys: [
          [0, 0],
          [0.6, 0],
          [2.6, 0.8],
          [4, 0.8],
          [4.6, 0],
        ],
      },
      {
        mover: 'wall.card',
        channel: 'moveX',
        keys: [
          [0, 0],
          [0.6, 0],
          [2.6, 0.8],
          [4, 0.8],
          [4.6, 0],
        ],
      },
      {
        mover: 'original.card',
        channel: 'moveX',
        keys: [
          [0, 0],
          [2.4, -0.2],
          [4, -0.2],
          [4.6, 0],
        ],
      },
      {
        mover: 'original.label',
        channel: 'moveX',
        keys: [
          [0, 0],
          [2.4, -0.2],
          [4, -0.2],
          [4.6, 0],
        ],
      },
      {
        mover: 'copy.card',
        channel: 'moveX',
        keys: [
          [0, 0],
          [2.4, -0.43],
          [4, -0.43],
          [4.6, 0],
        ],
      },
      {
        mover: 'copy.label',
        channel: 'moveX',
        keys: [
          [0, 0],
          [2.4, -0.43],
          [4, -0.43],
          [4.6, 0],
        ],
      },
    ],
  },
};

export default composed(spec);
