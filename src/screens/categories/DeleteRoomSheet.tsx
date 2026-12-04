import { useState } from 'react';
import { copy } from '@/copy';
import type { Category } from '@/lib/types';
import { Button } from '@/ui/Button';
import { LABEL } from '@/ui/form';
import { Sheet } from '@/ui/Sheet';

/**
 * Asks before a room is deleted, and where its plants go: "Move its N plants to…" when this phone knows of plants in
 * it, else "Delete Kitchen?". The room to move them to is always chosen, even for a room that looks empty here, because
 * another phone may have put plants in it that this phone hasn't seen yet. Nothing is deleted until the person confirms.
 */
export function DeleteRoomSheet({ category, others, count, onCancel, onConfirm }: {
  category: Category; others: Category[]; count: number; onCancel: () => void; onConfirm: (moveTo: string) => void;
}) {
  const [moveTo, setMoveTo] = useState(others[0]?.id ?? '');
  const empty = count === 0;
  const title = empty ? copy.categories.deleteTitle(category.name) : copy.categories.moveTitle(count);
  return (
    <Sheet label={title} onClose={onCancel}>
      <h2 className="font-display text-heading font-medium text-ink">{title}</h2>
      <p className="mb-4 mt-2 text-small text-muted">{empty ? copy.categories.deleteEmptyBody : copy.categories.moveBody(category.name)}</p>
      <fieldset className="mb-5">
        <legend className={LABEL}>{copy.categories.moveTo}</legend>
        <div className="divide-y divide-leaf-700/10 rounded-md border border-leaf-700/15">
          {others.map((c) => (
            <label key={c.id} className="flex min-h-12 cursor-pointer items-center gap-3 px-3.5 py-2 text-body">
              <input type="radio" name="move-to" value={c.id} checked={moveTo === c.id} onChange={() => setMoveTo(c.id)}
                className="h-5 w-5 flex-none accent-[var(--leaf-700)]" />
              <span className="min-w-0 break-words">{c.name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-col gap-2">
        <Button variant="danger" block disabled={!moveTo} onClick={() => onConfirm(moveTo)}>
          {empty ? copy.categories.deleteConfirm : copy.categories.moveConfirm}
        </Button>
        <Button variant="text" block onClick={onCancel}>{copy.common.cancel}</Button>
      </div>
    </Sheet>
  );
}
