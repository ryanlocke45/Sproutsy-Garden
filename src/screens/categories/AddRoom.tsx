import { useRef, useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { copy } from '@/copy';
import { categoryNameProblem } from '@/lib/gardenActions';
import type { Category } from '@/lib/types';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { INPUT, LABEL } from '@/ui/form';
import { OutdoorSwitch } from './OutdoorSwitch';

/** The "Add a room" form. After a refusal, focus goes back to the name, where the fix is typed. */
export function AddRoom({ categories, onAdd }: { categories: Category[]; onAdd: (name: string, outdoor: boolean) => Promise<string | null> }) {
  const [name, setName] = useState('');
  const [outdoor, setOutdoor] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const problem = categoryNameProblem(name, categories);
    if (problem) { setError(copy.categories.errors[problem]); input.current?.focus(); return; }
    setBusy(true);
    const failed = await onAdd(name, outdoor);
    setBusy(false);
    if (failed) { setError(failed); input.current?.focus(); return; }
    setName(''); setOutdoor(false);
    input.current?.focus();
  };

  return (
    <Card className="p-5">
      <form aria-labelledby="add-room-heading" onSubmit={(e) => void submit(e)} noValidate className="space-y-3">
        <h2 id="add-room-heading" className="font-display text-name font-medium">{copy.categories.addHeading}</h2>
        <div>
          <label htmlFor="new-room-name" className={LABEL}>{copy.categories.newNameLabel}</label>
          <input id="new-room-name" ref={input} className={INPUT} value={name} autoComplete="off"
            onChange={(e) => { setName(e.target.value); setError(null); }} />
        </div>
        <OutdoorSwitch checked={outdoor} onChange={setOutdoor} />
        {error && <p role="alert" className="rounded-sm bg-attention/10 p-3 text-small text-attention">{error}</p>}
        <Button type="submit" variant="soft" block disabled={busy} icon={<Plus size={18} aria-hidden="true" />}>{copy.categories.addButton}</Button>
      </form>
    </Card>
  );
}
