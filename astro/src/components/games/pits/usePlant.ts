import { useEffect, useState } from 'react';
import { isPlantSheet, type PlantSheet } from '../../../figures/kit/cards/plantsheet';

const sheets = new Map<string, Promise<PlantSheet>>();

function load(key: string): Promise<PlantSheet> {
  const known = sheets.get(key);
  if (known) return known;
  const sheet = fetch(`/games/plant/${key}.json`)
    .then((res): Promise<unknown> => (res.ok ? res.json() : Promise.reject(new Error(`plant ${key}: ${res.status}`))))
    .then((body) => (isPlantSheet(body) ? body : Promise.reject(new Error(`plant ${key}: not a plant sheet`))));
  sheets.set(key, sheet);
  // A failed fetch is not kept, so the next table tries again.
  sheet.catch(() => sheets.delete(key));
  return sheet;
}

/** The plant drawn for a number of players and of shared reactors: fetched once, null until it arrives. */
export function usePlant(players: number, shared: number): PlantSheet | null {
  const key = `${players}-${shared}`;
  const [got, setGot] = useState<{ key: string; sheet: PlantSheet } | null>(null);
  useEffect(() => {
    let live = true;
    load(key).then(
      (sheet) => live && setGot({ key, sheet }),
      (err: unknown) => console.error(err),
    );
    return () => {
      live = false;
    };
  }, [key]);
  return got?.key === key ? got.sheet : null;
}
