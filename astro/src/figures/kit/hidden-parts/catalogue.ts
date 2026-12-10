// One source: JuanSync7/frontend-kit, hidden-parts/src (@juansync7/hidden-parts). A project's copy is synced from it, never edited.
import { paramsOf, type Part } from './part.ts';
import { analogueMeter, chartRecorder } from './parts/gauges.ts';
import { crate, pallet } from './parts/freight.ts';
import { barrierGate, conveyor, cube, floorDuct, lane, parcel, puck, taskStation } from './parts/flow.ts';
import { keyboard, laptop, monitor, mouse } from './parts/devices.ts';
import { bladeRack, gatewayAppliance, heatsinkModule, serverRack, serviceBox } from './parts/machines.ts';
import { budgetColumn, ledgerBook, lectern } from './parts/records.ts';
import { drawerStore, filingCabinet, lockedCabinet, policyCabinet } from './parts/storage.ts';
import { officeChair, table, trolley, workbench } from './parts/furniture.ts';
import { workstationTower } from './parts/tower.ts';

/** Every part of the library, once each. A new part is added to its file under parts/ and here, then
 *  `npm run catalogue` writes catalogue.json and the README's table from this list. */
export const PARTS: readonly Part[] = [
  lane,
  parcel,
  barrierGate,
  conveyor,
  taskStation,
  cube,
  puck,
  floorDuct,
  budgetColumn,
  ledgerBook,
  lectern,
  analogueMeter,
  chartRecorder,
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
  pallet,
  crate,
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
    movers: part.movers(p).map((m) => ({ name: m.name, motions: m.motions, means: m.means })),
    carried: part.carried,
    hot: part.hot,
    from: part.from,
  };
}

/** The parts whose id, name, labels or what they depict hold any of `words`, best first: a part scores a
 *  point for each word found in a label and half a point for one found only in its name or description. */
export function search(words: readonly string[]): { id: string; score: number; labels: readonly string[] }[] {
  const ws = words.map((w) => w.toLowerCase().trim()).filter(Boolean);
  return PARTS.map((part) => {
    const labels = part.labels.map((l) => l.toLowerCase());
    const text = `${part.id} ${part.name} ${part.depicts}`.toLowerCase();
    const score = ws.reduce(
      (s, w) => s + (labels.some((l) => l.includes(w) || w.includes(l)) ? 1 : text.includes(w) ? 0.5 : 0),
      0,
    );
    return { id: part.id, score, labels: part.labels };
  })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1));
}
