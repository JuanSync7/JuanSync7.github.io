// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { paramsOf, type Part } from './part.ts';
import { analogueMeter, chartRecorder, referenceStandard } from './parts/gauges.ts';
import { skillGauge } from './parts/jigs.ts';
import { crate, pallet } from './parts/freight.ts';
import { barrierGate, conveyor, floorDuct, lane, parcel, taskStation } from './parts/flow.ts';
import { cube, puck } from './parts/workpieces.ts';
import { citationBoard, diagramBoard } from './parts/diagramming.ts';
import { checkTerminal, keyboard, laptop, monitor, mouse } from './parts/devices.ts';
import { circuitBoard, fpgaCard, testSocket, trainiumTray } from './parts/hardware.ts';
import { bladeRack, gatewayAppliance, heatsinkModule, ratchetWheel, serverRack, serviceBox } from './parts/machines.ts';
import { tapeRecorder } from './parts/recording.ts';
import { nailFixture } from './parts/fixtures.ts';
import { cardCatalogue, chainedLog } from './parts/library.ts';
import { xrayScanner } from './parts/security.ts';
import { bellBoard } from './parts/signals.ts';
import { sewingFrame } from './parts/binding.ts';
import { leverFrame, semaphoreSignal } from './parts/railway.ts';
import { canaryCage, tippingSkip } from './parts/mining.ts';
import { boundaryFence, laneStop } from './parts/stops.ts';
import { npuChassis } from './parts/accelerator.ts';
import { gloveBox } from './parts/quarantine.ts';
import { pageForme, typeCabinet } from './parts/printing.ts';
import { figureProofDesk } from './parts/proofing.ts';
import { stampPress } from './parts/stamping.ts';
import { witnessBoard } from './parts/witness.ts';
import { proofBoard } from './parts/lecture.ts';
import { budgetColumn, ledgerBook, lectern, pigeonholeSorter } from './parts/records.ts';
import { drawerStore, filingCabinet, lockedCabinet, policyCabinet } from './parts/storage.ts';
import { officeChair, table, trolley, workbench } from './parts/furniture.ts';
import { workstationTower } from './parts/tower.ts';
import { weighbridge } from './parts/weighing.ts';
import { baler } from './parts/baling.ts';
import { gameConsole } from './parts/games.ts';
import { prepBoard, tarePot } from './parts/kitchen.ts';
import { copyStand } from './parts/photography.ts';
import { uprightPiano } from './parts/piano.ts';
import { typewriter } from './parts/typing.ts';
import { speedHump } from './parts/roads.ts';
import { musicStand } from './parts/music.ts';
import { paperStack } from './parts/paper.ts';
import { patientMonitor } from './parts/clinic.ts';
import { flapBoard } from './parts/airport.ts';
import { andonStation } from './parts/factory.ts';
import { toolChest } from './parts/workshop.ts';
import { cardReader } from './parts/punchcards.ts';
import { cordSwitchboard } from './parts/exchange.ts';
import { highJump } from './parts/athletics.ts';
import { grainBin } from './parts/farm.ts';
import { mooringBollard, quayGate } from './parts/quay.ts';
import { cueGong } from './parts/gong.ts';
import { strawberryGlasshouse } from './parts/greenhouse.ts';
import { handScroll } from './parts/painting.ts';
import { diceTray } from './parts/dice.ts';
import { cabinBag, packedSuitcase } from './parts/luggage.ts';
import { terracedRow } from './parts/terrace.ts';
import { waterCrossConnection } from './parts/plumbing.ts';
import { holds, synonymsOf } from './words.ts';

/** Every part of the library, once each. A new part is added to its file under parts/ and here, then
 *  `npm run catalogue` writes catalogue.json and the README's table from this list. */
export const PARTS: readonly Part[] = [
  lane,
  parcel,
  barrierGate,
  laneStop,
  boundaryFence,
  bellBoard,
  witnessBoard,
  proofBoard,
  figureProofDesk,
  conveyor,
  taskStation,
  cube,
  puck,
  floorDuct,
  budgetColumn,
  ledgerBook,
  lectern,
  ratchetWheel,
  pigeonholeSorter,
  analogueMeter,
  chartRecorder,
  referenceStandard,
  table,
  workbench,
  trolley,
  officeChair,
  drawerStore,
  filingCabinet,
  lockedCabinet,
  policyCabinet,
  serviceBox,
  gatewayAppliance,
  serverRack,
  bladeRack,
  heatsinkModule,
  workstationTower,
  monitor,
  keyboard,
  mouse,
  laptop,
  checkTerminal,
  fpgaCard,
  testSocket,
  circuitBoard,
  trainiumTray,
  tapeRecorder,
  skillGauge,
  npuChassis,
  gloveBox,
  pageForme,
  typeCabinet,
  sewingFrame,
  leverFrame,
  semaphoreSignal,
  canaryCage,
  tippingSkip,
  weighbridge,
  stampPress,
  diagramBoard,
  citationBoard,
  xrayScanner,
  cardCatalogue,
  chainedLog,
  nailFixture,
  pallet,
  crate,
  gameConsole,
  tarePot,
  speedHump,
  musicStand,
  paperStack,
  patientMonitor,
  flapBoard,
  andonStation,
  toolChest,
  cardReader,
  baler,
  prepBoard,
  copyStand,
  waterCrossConnection,
  uprightPiano,
  typewriter,
  cordSwitchboard,
  highJump,
  grainBin,
  quayGate,
  mooringBollard,
  strawberryGlasshouse,
  handScroll,
  diceTray,
  packedSuitcase,
  cabinBag,
  cueGong,
  terracedRow,
];

export const partOf = (id: string): Part | undefined => PARTS.find((p) => p.id === id);

const round = (x: number): number => Math.round(x * 1000) / 1000;

/** A part as the catalogue lists it: everything a scene needs to choose and place it, at its default params. */
export function entryOf(part: Part) {
  const p = paramsOf(part);
  const [x0, y0, z0, x1, y1, z1] = part.box(p);
  return {
    id: part.id,
    name: part.name,
    depicts: part.depicts,
    labels: part.labels,
    category: part.category,
    size: [round(x1 - x0), round(z1 - z0), round(y1 - y0)],
    box: [x0, y0, z0, x1, y1, z1].map(round),
    foot: part.foot(p).map(round),
    stands: part.stands,
    front: part.front,
    params: part.params,
    anchors: Object.fromEntries(Object.entries(part.anchors(p)).map(([k, a]) => [k, { ...a, at: a.at.map(round) }])),
    tops: part.tops(p),
    bays: part.bays(p),
    movers: part.movers(p).map((m) => ({ name: m.name, does: m.does.map((d) => ({ ...d, range: d.range?.map(round), period: d.period === undefined ? undefined : round(d.period) })), means: m.means })), // prettier-ignore
    carried: part.carried,
    hot: part.hot,
    from: part.from,
  };
}

/** How well part `part` answers one search word: 1 when a label holds it or it holds a label (word by word,
 *  by stem: 'tests' finds 'test bench', 'log' does not find 'logistics'), 0.75 when a label holds one of its
 *  synonyms (synonyms.ts), 0.5 when only the part's id, name or what it depicts holds it, else 0. */
function scoreOf(part: Part, word: string): number {
  if (part.labels.some((l) => holds(l, word) || holds(word, l))) return 1;
  if (synonymsOf(word).some((s) => part.labels.some((l) => holds(l, s)))) return 0.75;
  return holds(`${part.id} ${part.name} ${part.depicts}`, word) ? 0.5 : 0;
}

/** The parts whose labels, synonyms of them, id, name or description hold any of `words`, best first, each
 *  scored by the sum of `scoreOf` over the words. */
export function search(words: readonly string[]): { id: string; score: number; labels: readonly string[] }[] {
  const ws = words.map((w) => w.toLowerCase().trim()).filter(Boolean);
  return PARTS.map((part) => ({
    id: part.id,
    score: ws.reduce((s, w) => s + scoreOf(part, w), 0),
    labels: part.labels,
  })) // prettier-ignore
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1));
}
