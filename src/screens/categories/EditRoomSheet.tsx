import { useRef, useState, type FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import { copy } from '@/copy';
import { categoryNameProblem } from '@/lib/gardenActions';
import type { Category } from '@/lib/types';
import { Button } from '@/ui/Button';
import { INPUT, LABEL } from '@/ui/form';
import { Sheet } from '@/ui/Sheet';
import { OutdoorSwitch } from './OutdoorSwitch';

/** Rename a room, switch it between indoor and outdoor, or start deleting it. */
export function EditRoomSheet({ category, categories, onClose, onSave, onDelete }: {
  category: Category; categories: Category[]; onClose: () => void;
  onSave: (patch: { name?: string; isOutdoor?: boolean }) => Promise<string | null>; onDelete: () => void;
}) {
  const [name, setName] = useState(category.name);
  const [outdoor, setOutdoor] = useState(category.isOutdoor);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const last = categories.length <= 1;

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const problem = categoryNameProblem(name, categories, category.id);
    if (problem) { setError(copy.categories.errors[problem]); input.current?.focus(); return; }
    const patch: { name?: string; isOutdoor?: boolean } = {};
    if (name.trim() !== category.name) patch.name = name;
    if (outdoor !== category.isOutdoor) patch.isOutdoor = outdoor;
    setBusy(true);
    const failed = await onSave(patch);
    setBusy(false);
    if (failed) { setError(failed); input.current?.focus(); }
  };

  return (
    <Sheet label={copy.categories.editTitle} onClose={onClose}>
      <h2 className="mb-4 font-display text-heading font-medium text-ink">{copy.categories.editTitle}</h2>
      <form onSubmit={(e) => void save(e)} noValidate className="space-y-3">
        <div>
          <label htmlFor="room-name" className={LABEL}>{copy.categories.nameLabel}</label>
          <input id="room-name" ref={input} className={INPUT} value={name} autoComplete="off"
            onChange={(e) => { setName(e.target.value); setError(null); }} />
        </div>
        <OutdoorSwitch checked={outdoor} onChange={setOutdoor} />
        {error && <p role="alert" className="rounded-sm bg-attention/10 p-3 text-small text-attention">{error}</p>}
        <Button type="submit" block disabled={busy}>{copy.categories.save}</Button>
      </form>
      <div className="mt-5 border-t border-leaf-700/10 pt-4">
        {last && <p className="mb-3 text-small text-muted">{copy.categories.lastOne}</p>}
        <Button variant="ghost" block disabled={last} onClick={onDelete} icon={<Trash2 size={18} aria-hidden="true" />}>
          {copy.categories.deleteButton}
        </Button>
      </div>
    </Sheet>
  );
}
