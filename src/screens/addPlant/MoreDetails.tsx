import { copy } from '@/copy';
import { PLANT_LIMITS } from '@/lib/gardenActions';
import type { Day } from '@/lib/types';
import type { Details } from './details';
import { INPUT, LABEL } from '@/ui/form';

const MONTHS = Array.from({ length: 12 }, (_, i) => new Date(2000, i, 1).toLocaleDateString('en-US', { month: 'long' }));

/** Nickname, when it was acquired (to the day, month or year), last watered, how often to check, notes. */
export function MoreDetails({ open, onToggle, value, onChange, today }: {
  open: boolean; onToggle: (open: boolean) => void; value: Details; onChange: (d: Details) => void; today: Day;
}) {
  const set = <K extends keyof Details>(k: K, v: Details[K]) => onChange({ ...value, [k]: v });
  return (
    <details open={open} onToggle={(e) => onToggle((e.currentTarget as HTMLDetailsElement).open)} className="rounded-md bg-paper">
      <summary className="flex min-h-12 cursor-pointer items-center px-4 font-display text-name font-medium">{copy.add.moreDetails}</summary>
      <div className="space-y-4 px-4 pb-4">
        <div>
          <label htmlFor="plant-nickname" className={LABEL}>{copy.add.nickname}</label>
          <input id="plant-nickname" className={INPUT} value={value.nickname} autoComplete="off"
            onChange={(e) => set('nickname', e.target.value)} />
        </div>

        <fieldset>
          <legend className={LABEL}>{copy.add.acquiredLegend}</legend>
          <div className="mb-2 flex flex-wrap gap-x-4 gap-y-1">
            {(['day', 'month', 'year'] as const).map((p) => (
              <label key={p} className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-small">
                <input type="radio" name="acquired-precision" checked={value.precision === p} onChange={() => set('precision', p)}
                  className="h-5 w-5 accent-[var(--leaf-700)]" />
                {copy.add.precision[p]}
              </label>
            ))}
          </div>
          {value.precision === 'day' && (
            <div>
              <label htmlFor="plant-acquired" className="sr-only">{copy.add.acquiredDay}</label>
              <input id="plant-acquired" type="date" className={INPUT} value={value.acquiredDay} max={today} onChange={(e) => set('acquiredDay', e.target.value)} />
            </div>
          )}
          {value.precision !== 'day' && (
            <div className="flex gap-2">
              {value.precision === 'month' && (
                <div className="flex-1">
                  <label htmlFor="plant-acquired-month" className="sr-only">{copy.add.acquiredMonth}</label>
                  <select id="plant-acquired-month" className={INPUT} value={value.acquiredMonth} onChange={(e) => set('acquiredMonth', e.target.value)}>
                    {MONTHS.map((m, i) => <option key={m} value={String(i + 1)}>{m}</option>)}
                  </select>
                </div>
              )}
              <div className="w-32">
                <label htmlFor="plant-acquired" className="sr-only">{copy.add.acquiredYear}</label>
                <input id="plant-acquired" type="number" inputMode="numeric" min={1900} max={Number(today.slice(0, 4))} className={INPUT}
                  value={value.acquiredYear} onChange={(e) => set('acquiredYear', e.target.value)} />
              </div>
            </div>
          )}
        </fieldset>

        <div>
          <label htmlFor="plant-watered" className={LABEL}>{copy.add.lastWatered}</label>
          <input id="plant-watered" type="date" className={INPUT} value={value.lastWatered} max={today} onChange={(e) => set('lastWatered', e.target.value)} />
        </div>

        <div>
          <label htmlFor="plant-every" className={LABEL}>{copy.add.waterEvery}</label>
          <div className="flex items-center gap-2">
            <input id="plant-every" type="number" inputMode="numeric" min={PLANT_LIMITS.everyMin} max={PLANT_LIMITS.everyMax} step={1}
              className={`${INPUT} w-28`} value={value.every} aria-describedby="plant-every-unit" onChange={(e) => set('every', e.target.value)} />
            <span id="plant-every-unit" className="text-body">{copy.add.days}</span>
          </div>
        </div>

        <div>
          <label htmlFor="plant-notes" className={LABEL}>{copy.add.notes}</label>
          <textarea id="plant-notes" rows={3} className={`${INPUT} h-auto py-2.5`} value={value.notes} onChange={(e) => set('notes', e.target.value)} />
        </div>
      </div>
    </details>
  );
}
