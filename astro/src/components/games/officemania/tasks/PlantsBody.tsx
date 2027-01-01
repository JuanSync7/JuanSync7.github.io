import { list, num, str, type Fields } from '../../../../lib/games/officemania/web/src/read';
import * as W from '../../../../lib/games/officemania/web/src/words/tasks';
import { HOOK as H } from '../../../../lib/games/officemania/web/src/hooks';
import { fields, type TaskProps } from './task-props';

/** The office plants, a row each: how long it has been dry, and the key that waters it. */
export default function PlantsBody({ item, act }: TaskProps) {
  const v: Fields = item.view;
  return (
    <>
      {num(v.tries) ? <p className="om-note">{W.notDriest(num(v.tries))}</p> : null}
      {list(v.plants).map((x, i) => {
        const plant = fields(x);
        const name = str(plant.name) ?? '';
        const days = num(plant.days) ?? 0;
        return (
          <div className="om-row" key={name} data-om={H.row} data-item={name}>
            <span data-om={H.row_label}>{W.plantDry(name, days)}</span>
            {plant.watered === true ? (
              <span>{W.LABEL.watered}</span>
            ) : (
              <button type="button" className="om-key" data-om={H.water} data-days={days} aria-label={W.waterPlant(name)} onClick={() => act({ a: 'pick', field: 0, choice: i })}>
                {W.BUTTON.water}
              </button>
            )}
          </div>
        );
      })}
    </>
  );
}
