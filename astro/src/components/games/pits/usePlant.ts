import { useEffect, useState } from 'react';
import { isPlantSheet, type PlantSheet } from '../../../figures/kit/cards/plantsheet';

const sheets = new Map<number, Promise<PlantSheet>>();

function load(players: number): Promise<PlantSheet> {
  const known = sheets.get(players);
  if (known) return known;
  const sheet = fetch(`/games/plant/${players}.json`)
    .then((res): Promise<unknown> => (res.ok ? res.json() : Promise.reject(new Error(`plant ${players}: ${res.status}`))))
    .then((body) => (isPlantSheet(body) ? body : Promise.reject(new Error(`plant ${players}: not a plant sheet`))));
  sheets.set(players, sheet);
  // A failed fetch is not kept, so the next table tries again.
  sheet.catch(() => sheets.delete(players));
  return sheet;
}

/** The plant drawn for a number of players: fetched once, null until it arrives. */
export function usePlant(players: number): PlantSheet | null {
  const [got, setGot] = useState<{ players: number; sheet: PlantSheet } | null>(null);
  useEffect(() => {
    let live = true;
    load(players).then(
      (sheet) => live && setGot({ players, sheet }),
      (err: unknown) => console.error(err),
    );
    return () => {
      live = false;
    };
  }, [players]);
  return got?.players === players ? got.sheet : null;
}
