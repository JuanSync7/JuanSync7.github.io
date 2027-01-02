import {
  AmbientLight,
  type BufferGeometry,
  CylinderGeometry,
  Color,
  DirectionalLight,
  PMREMGenerator,
  Quaternion,
  type Scene,
  Vector3,
  type WebGLRenderer,
  Group,
  InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { NightKey } from '../../styles/tokens/palette';
import { hexOf } from './ink';
import { body, GAP, STUD_H, STUD_R, type Part } from './legomesh';
import { jointsOf, spot } from './legojoint';
import { apply, type V3 } from './legopose';
import { PLATE, studsOf, turn, type Piece } from './legoset';
import { buildStages, poseMatrix } from './legostage';

/** Three ways to draw one LEGO model: the wireframe plan and the smooth isometric model (one
 *  solid per shape), and the LEGO itself (one instanced mesh per piece shape, with sub-assemblies
 *  built upright on a side pad before arcing over to click onto their hinge or bracket). */

export const TONE: Record<NonNullable<Part['tone']>, NightKey> = { rim: 'inkSoft', dark: 'line2' };
const ANGLE: Record<Piece['rot'], number> = { 0: 0, 1: -Math.PI / 2, 2: Math.PI, 3: Math.PI / 2 };

const localPlacement = (p: Piece): Matrix4 => {
  const [x, z] = p.kind === 'wheel' || p.kind === 'axle' ? [p.x, p.z] : turn(p, 0, 0);
  return new Matrix4().makeRotationY(ANGLE[p.rot]).setPosition(x, p.y * PLATE, z);
};

/** Where a piece's own frame sits in the model (on its grid, then where its sub-assembly sits). */
export function placement(p: Piece, lift = 0): Matrix4 {
  const m = localPlacement(p);
  if (p.pose) m.premultiply(poseMatrix(p.pose));
  m.elements[13] = (m.elements[13] ?? 0) + lift;
  return m;
}

export function legoLight(scene: Scene, renderer: WebGLRenderer, own: (d: () => void) => void): void {
  const pm = new PMREMGenerator(renderer);
  const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  pm.dispose();
  scene.environment = env;
  own(() => env.dispose());
  const white = new Color(hexOf('inkStrong'));
  scene.add(new AmbientLight(white, 0.55));
  const sun = new DirectionalLight(white, 1.5);
  sun.position.set(-20, 40, -30);
  scene.add(sun);
}

export const plastic = (): MeshStandardMaterial => new MeshStandardMaterial({ roughness: 0.38, metalness: 0 });

export interface LegoModel {
  group: Group;
  /** Places piece i (`lift` world units above its spot, or null to hide; `dock` 0..1 from build pad to joint). */
  place(i: number, lift: number | null, dock?: number): void;
  commit(): void;
}

export function legoModel(pieces: Piece[], own: (d: () => void) => void, under = false): LegoModel {
  const group = new Group();
  const stages = buildStages(pieces);
  const shapes = new Map<string, { parts: Part[]; owners: number[] }>();
  const bodyOf = (p: Piece): Part[] => body(p, { studs: false, gap: GAP, under });
  pieces.forEach((p, i) => {
    const k = [p.kind, p.w, p.d, p.h, p.hand, p.cy, p.r].join('|');
    const e = shapes.get(k) ?? { parts: bodyOf(p), owners: [] };
    e.owners.push(i);
    shapes.set(k, e);
  });
  const slots: { mesh: InstancedMesh; n: number }[][] = pieces.map(() => []);
  const col = new Color();
  const add = (geo: BufferGeometry, count: number): InstancedMesh => {
    const mesh = new InstancedMesh(geo, plastic(), count);
    own(() => {
      geo.dispose();
      mesh.material.dispose();
      mesh.dispose();
    });
    group.add(mesh);
    return mesh;
  };
  for (const { parts, owners } of shapes.values())
    for (const part of parts) {
      const mesh = add(part.geo, owners.length);
      owners.forEach((i, n) => {
        const p = pieces[i];
        if (!p) return;
        mesh.setMatrixAt(n, placement(p));
        mesh.setColorAt(n, col.set(hexOf(part.tone ? TONE[part.tone] : p.tone)));
        slots[i]?.push({ mesh, n });
      });
    }
  const sockets = new Map<string, number>();
  pieces.forEach((p, i) => jointsOf(p).forEach((j) => j.kind === 'socket' && sockets.set(spot(j.at), i)));
  const studs: { owner: number; cover: number; local: Matrix4 }[] = [];
  pieces.forEach((p, i) => {
    const { at, top } = studsOf(p);
    for (const [x, z] of at) {
      const v: V3 = [x + 0.5, top * PLATE, z + 0.5];
      studs.push({
        owner: i,
        cover: sockets.get(spot(apply(p.pose, v))) ?? -1,
        local: new Matrix4().makeTranslation(...v),
      });
    }
  });
  const nub = new CylinderGeometry(STUD_R, STUD_R, STUD_H, 16).translate(0, STUD_H / 2, 0);
  const nubs = add(nub, studs.length);
  const ofOwner: number[][] = pieces.map(() => []);
  const coverOf: number[][] = pieces.map(() => []);
  studs.forEach((s, n) => {
    nubs.setColorAt(n, col.set(hexOf(pieces[s.owner]?.tone ?? 'ink2')));
    ofOwner[s.owner]?.push(n);
    if (s.cover >= 0) coverOf[s.cover]?.push(n);
  });
  const hidden = new Matrix4().makeScale(0, 0, 0);
  const locals = pieces.map(localPlacement);
  const lifts: (number | null | undefined)[] = pieces.map(() => undefined);
  const docks: number[] = pieces.map(() => 1);
  const m = new Matrix4();
  const pos = new Vector3();
  const quat = new Quaternion();
  const one = new Vector3(1, 1, 1);
  const dirty = new Set<InstancedMesh>();
  const touchedPieces = new Set<number>();
  const touchedStuds = new Set<number>();
  const api: LegoModel = {
    group,
    place: (i, lift, dock = 1) => {
      if (lifts[i] === lift && docks[i] === dock) return;
      lifts[i] = lift;
      docks[i] = dock;
      const sub = pieces[i]?.sub;
      if (sub && stages.has(sub)) stages.get(sub)!.dock = dock;
      touchedPieces.add(i);
      for (const n of ofOwner[i] ?? []) touchedStuds.add(n);
      for (const n of coverOf[i] ?? []) touchedStuds.add(n);
    },
    commit: () => {
      for (const st of stages.values()) {
        quat.slerpQuaternions(st.q0, st.q1, st.dock);
        pos.lerpVectors(st.s0, st.s1, st.dock);
        pos.y += 4 * st.dock * (1 - st.dock) * st.arc;
        st.cur.compose(pos, quat, one);
      }
      for (const i of touchedPieces) {
        const loc = locals[i];
        if (!loc) continue;
        const lift = lifts[i];
        if (lift === null || lift === undefined) m.copy(hidden);
        else {
          const st = pieces[i]?.sub ? stages.get(pieces[i]!.sub!) : undefined;
          if (st) m.multiplyMatrices(st.cur, loc);
          else m.copy(loc);
          m.elements[13] = (m.elements[13] ?? 0) + lift;
        }
        for (const s of slots[i] ?? []) {
          s.mesh.setMatrixAt(s.n, m);
          dirty.add(s.mesh);
        }
      }
      touchedPieces.clear();
      for (const n of touchedStuds) {
        const s = studs[n];
        if (!s) continue;
        const up = lifts[s.owner];
        const same = s.cover >= 0 && pieces[s.cover]?.sub === pieces[s.owner]?.sub;
        const covered = s.cover >= 0 && lifts[s.cover] === 0 && (same || (docks[s.cover] ?? 1) >= 0.999);
        if (up === null || up === undefined || covered) nubs.setMatrixAt(n, hidden);
        else {
          const st = pieces[s.owner]?.sub ? stages.get(pieces[s.owner]!.sub!) : undefined;
          if (st) m.multiplyMatrices(st.cur, s.local);
          else m.copy(s.local);
          m.elements[13] = (m.elements[13] ?? 0) + up;
          nubs.setMatrixAt(n, m);
        }
      }
      if (touchedStuds.size) dirty.add(nubs);
      touchedStuds.clear();
      for (const mesh of dirty) mesh.instanceMatrix.needsUpdate = true;
      dirty.clear();
    },
  };
  pieces.forEach((_, i) => api.place(i, 0, 1));
  api.commit();
  return api;
}
