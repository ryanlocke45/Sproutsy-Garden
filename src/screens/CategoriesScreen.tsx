import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type FormEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp, CloudOff, GripVertical, Pencil, Plus, Trash2 } from 'lucide-react';
import { copy } from '@/copy';
import { CategoryError, categoryNameProblem, useGarden } from '@/lib/garden';
import { hrefFor } from '@/lib/route';
import { logKind } from '@/lib/safeLog';
import { useOnline } from '@/lib/useOnline';
import type { Category } from '@/lib/types';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { ConfirmHold } from '@/ui/ConfirmHold';
import { Sheet } from '@/ui/Sheet';

const INPUT = 'h-12 w-full rounded-sm border border-leaf-700/25 bg-paper px-3.5 text-body text-ink';
const LABEL = 'mb-1.5 block text-small font-semibold text-leaf-900';
const ICON_BUTTON = 'grid h-11 w-11 flex-none place-items-center rounded-full text-leaf-800 hover:bg-leaf-50 disabled:cursor-not-allowed disabled:opacity-30';

function errorText(err: unknown): string {
  if (err instanceof CategoryError) return copy.categories.errors[err.kind];
  logKind('rooms: save', err);
  return copy.categories.errors.failed;
}

const sameOrder = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);

/** An on/off switch with a fixed name ("Outdoor room"); on means outdoor. */
function OutdoorSwitch({ checked, onChange }: { checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}
      className="inline-flex min-h-11 items-center gap-3 rounded-pill pr-2 text-small font-semibold text-leaf-900">
      <span aria-hidden="true" className={`relative h-7 w-12 flex-none rounded-pill transition-colors ${checked ? 'bg-leaf-700' : 'bg-leaf-200'}`}>
        <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-paper shadow transition-transform ${checked ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
      </span>
      {copy.categories.outdoorSwitch}
    </button>
  );
}

function EditSheet({ category, categories, onClose, onSave, onDelete }: {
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

/** "Move its N plants to…": the room to move them to, picked before anything is deleted. */
function MoveSheet({ category, others, count, onCancel, onConfirm }: {
  category: Category; others: Category[]; count: number; onCancel: () => void; onConfirm: (moveTo: string) => void;
}) {
  const [moveTo, setMoveTo] = useState(others[0]?.id ?? '');
  const title = copy.categories.moveTitle(count);
  return (
    <Sheet label={title} onClose={onCancel}>
      <h2 className="font-display text-heading font-medium text-ink">{title}</h2>
      <p className="mb-4 mt-2 text-small text-muted">{copy.categories.moveBody(category.name)}</p>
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
        <Button variant="danger" block disabled={!moveTo} onClick={() => onConfirm(moveTo)}>{copy.categories.moveConfirm}</Button>
        <Button variant="text" block onClick={onCancel}>{copy.common.cancel}</Button>
      </div>
    </Sheet>
  );
}

function AddRoom({ categories, onAdd }: { categories: Category[]; onAdd: (name: string, outdoor: boolean) => Promise<string | null> }) {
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
    if (failed) { setError(failed); return; }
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

type Drag = { id: string; pointerId: number; start: string[]; order: string[] };

export default function CategoriesScreen() {
  const { categories, plants, actions } = useGarden();
  const online = useOnline();
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [optimistic, setOptimistic] = useState<string[] | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const dragRef = useRef<Drag | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [focusHeading, setFocusHeading] = useState(0);
  const moveButtons = useRef(new Map<string, HTMLButtonElement>());
  const pendingFocus = useRef<{ id: string; dir: 'up' | 'down' } | null>(null);
  const reordering = useRef(0);
  // Changes run one after another, so each one reads the phone copy as the one before left it.
  const chain = useRef<Promise<unknown>>(Promise.resolve());
  const serial = useCallback(<T,>(fn: () => Promise<T>): Promise<T> => {
    const run = chain.current.then(fn, fn);
    chain.current = run.catch(() => undefined);
    return run;
  }, []);

  const byId = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const savedIds = useMemo(() => categories.map((c) => c.id), [categories]);
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of plants) m.set(p.categoryId, (m.get(p.categoryId) ?? 0) + 1);
    return m;
  }, [plants]);
  // What is shown: a drag in progress, else a reorder not yet read back from the phone copy, else the saved order.
  // Rooms that came or went meanwhile (sync) are taken into account.
  const shown = useMemo(() => {
    const wanted = drag?.order ?? optimistic ?? savedIds;
    const out = wanted.filter((id) => byId.has(id));
    for (const id of savedIds) if (!out.includes(id)) out.push(id);
    return out;
  }, [drag, optimistic, savedIds, byId]);

  // The reorder has been read back (or another change arrived while none is pending): show the saved order again.
  useEffect(() => {
    if (optimistic && (sameOrder(optimistic, savedIds) || reordering.current === 0)) setOptimistic(null);
  }, [optimistic, savedIds]);

  // After a move, focus stays with the room that moved: on the same button, or on the other one when it reached an end.
  const shownKey = shown.join(',');
  useLayoutEffect(() => {
    const want = pendingFocus.current;
    if (!want) return;
    const same = moveButtons.current.get(`${want.id}:${want.dir}`);
    const other = moveButtons.current.get(`${want.id}:${want.dir === 'up' ? 'down' : 'up'}`);
    const target = same && !same.disabled ? same : other;
    if (target && !target.disabled) { target.focus(); pendingFocus.current = null; }
  }, [shownKey]);

  useEffect(() => { if (focusHeading > 0) heading.current?.focus(); }, [focusHeading]);

  const reorder = useCallback(async (order: string[], movedId: string) => {
    setError(null);
    setOptimistic(order);
    reordering.current++;
    try {
      await serial(() => actions.reorderCategories(order));
      const name = byId.get(movedId)?.name ?? '';
      setStatus(copy.categories.moved(name, order.indexOf(movedId) + 1, order.length));
    } catch (err) {
      setOptimistic(null);
      setError(errorText(err));
    } finally {
      reordering.current--;
    }
  }, [actions, byId, serial]);

  const move = (id: string, dir: 'up' | 'down') => {
    const i = shown.indexOf(id);
    const j = dir === 'up' ? i - 1 : i + 1;
    if (i < 0 || j < 0 || j >= shown.length) return;
    const next = [...shown];
    [next[i], next[j]] = [next[j], next[i]];
    pendingFocus.current = { id, dir };
    void reorder(next, id);
  };

  // Dragging by the handle, with pointer events (mouse, touch and pen). Listening on the window keeps the drag going
  // when the list re-renders the row under the finger. The up and down buttons do the same for keyboards and screen readers.
  const dragging = drag !== null;
  useEffect(() => {
    if (!dragging) return;
    const update = (d: Drag | null) => { dragRef.current = d; setDrag(d); };
    const onMove = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d || e.pointerId !== d.pointerId || !list.current) return;
      const others = [...list.current.querySelectorAll<HTMLElement>('[data-room-id]')].filter((r) => r.dataset.roomId !== d.id);
      let index = 0;
      for (const r of others) {
        const box = r.getBoundingClientRect();
        if (e.clientY > box.top + box.height / 2) index++;
      }
      const next = d.order.filter((x) => x !== d.id);
      next.splice(index, 0, d.id);
      if (!sameOrder(next, d.order)) update({ ...d, order: next });
    };
    const finish = (e: PointerEvent, keep: boolean) => {
      const d = dragRef.current;
      if (!d || e.pointerId !== d.pointerId) return;
      update(null);
      if (keep && !sameOrder(d.order, d.start)) void reorder(d.order, d.id);
    };
    const onUp = (e: PointerEvent) => finish(e, true);
    const onCancel = (e: PointerEvent) => finish(e, false);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
    };
  }, [dragging, reorder]);

  const startDrag = (e: ReactPointerEvent, id: string) => {
    if (dragRef.current || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault();
    const d = { id, pointerId: e.pointerId, start: shown, order: shown };
    dragRef.current = d;
    setDrag(d);
  };

  const closeEdit = useCallback(() => setEditing(null), []);
  const cancelDelete = useCallback(() => setDeleting(null), []);

  const save = async (id: string, patch: { name?: string; isOutdoor?: boolean }): Promise<string | null> => {
    try {
      await serial(() => actions.updateCategory(id, patch));
      setEditing(null);
      setStatus(copy.categories.saved(patch.name?.trim() ?? byId.get(id)?.name ?? ''));
      return null;
    } catch (err) { return errorText(err); }
  };

  const add = async (name: string, outdoor: boolean): Promise<string | null> => {
    try {
      await serial(() => actions.addCategory(name, outdoor));
      setStatus(copy.categories.added(name.trim()));
      return null;
    } catch (err) { return errorText(err); }
  };

  const remove = async (category: Category, moveTo: string, count: number) => {
    setDeleting(null);
    setError(null);
    try {
      await serial(() => actions.deleteCategory(category.id, moveTo));
      const to = byId.get(moveTo)?.name ?? '';
      setStatus(count > 0 ? copy.categories.deletedMoved(category.name, count, to) : copy.categories.deleted(category.name));
      setFocusHeading((n) => n + 1); // its row is gone: focus goes to the top of the screen
    } catch (err) { setError(errorText(err)); }
  };

  const editingCategory = editing ? byId.get(editing) : undefined;
  const deletingCategory = deleting ? byId.get(deleting) : undefined;
  const deleteOthers = deletingCategory ? categories.filter((c) => c.id !== deletingCategory.id) : [];
  const deleteCount = deletingCategory ? counts.get(deletingCategory.id) ?? 0 : 0;

  return (
    <section className="space-y-4 pt-4">
      <a href={hrefFor('profile')} className="inline-flex min-h-11 items-center gap-1.5 text-small font-semibold text-leaf-700">
        <ArrowLeft size={18} aria-hidden="true" />{copy.categories.back}
      </a>
      <h1 ref={heading} tabIndex={-1} className="font-display text-title font-medium text-leaf-900 outline-none">{copy.categories.title}</h1>
      <p className="text-small text-muted">{copy.categories.intro}</p>
      {!online && (
        <p role="status" className="flex items-center gap-2 rounded-md bg-leaf-50 p-3 text-small text-leaf-800">
          <CloudOff size={18} className="flex-none" aria-hidden="true" />{copy.categories.offlineNote}
        </p>
      )}
      {/* Always present, so each change is read out; words only, never a control. */}
      <p role="status" data-testid="rooms-status" className={status ? 'rounded-sm bg-leaf-50 p-3 text-small text-leaf-800' : 'sr-only'}>{status}</p>
      {error && <p role="alert" className="rounded-sm bg-attention/10 p-3 text-small text-attention">{error}</p>}

      <Card className="px-2 py-1">
        <ul ref={list} aria-label={copy.categories.listLabel} className="divide-y divide-leaf-700/10">
          {shown.map((id, i) => {
            const c = byId.get(id)!;
            const n = counts.get(id) ?? 0;
            const lifted = drag?.id === id;
            return (
              <li key={id} data-testid="room" data-room-id={id}
                className={`flex items-center gap-0.5 py-1.5 ${lifted ? 'relative z-10 rounded-md bg-leaf-50 shadow-[0_6px_18px_-8px_rgba(40,52,36,.4)]' : ''}`}>
                <span data-testid="drag-handle" aria-hidden="true" onPointerDown={(e) => startDrag(e, id)}
                  className={`grid h-11 w-11 flex-none touch-none select-none place-items-center text-muted ${lifted ? 'cursor-grabbing' : 'cursor-grab'}`}>
                  <GripVertical size={20} />
                </span>
                <span className="min-w-0 flex-1 px-1">
                  <span data-testid="room-name" className="block break-words text-body font-semibold">{c.name}</span>
                  <span className="block text-caption text-muted">
                    {c.isOutdoor ? copy.categories.outdoor : copy.categories.indoor} · {copy.categories.plantCount(n)}
                  </span>
                </span>
                <button type="button" aria-label={copy.categories.moveUp(c.name)} disabled={i === 0} onClick={() => move(id, 'up')}
                  ref={(el) => { if (el) moveButtons.current.set(`${id}:up`, el); else moveButtons.current.delete(`${id}:up`); }}
                  className={ICON_BUTTON}>
                  <ChevronUp size={20} aria-hidden="true" />
                </button>
                <button type="button" aria-label={copy.categories.moveDown(c.name)} disabled={i === shown.length - 1} onClick={() => move(id, 'down')}
                  ref={(el) => { if (el) moveButtons.current.set(`${id}:down`, el); else moveButtons.current.delete(`${id}:down`); }}
                  className={ICON_BUTTON}>
                  <ChevronDown size={20} aria-hidden="true" />
                </button>
                <button type="button" aria-label={copy.categories.edit(c.name)} onClick={() => setEditing(id)} className={ICON_BUTTON}>
                  <Pencil size={18} aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      </Card>

      <AddRoom categories={categories} onAdd={add} />

      {editingCategory && (
        <EditSheet
          key={editingCategory.id} category={editingCategory} categories={categories} onClose={closeEdit}
          onSave={(patch) => save(editingCategory.id, patch)}
          onDelete={() => { setEditing(null); setDeleting(editingCategory.id); }}
        />
      )}
      {deletingCategory && deleteCount > 0 && (
        <MoveSheet category={deletingCategory} others={deleteOthers} count={deleteCount} onCancel={cancelDelete}
          onConfirm={(to) => void remove(deletingCategory, to, deleteCount)} />
      )}
      {deletingCategory && deleteCount === 0 && deleteOthers.length > 0 && (
        <ConfirmHold
          title={copy.categories.deleteTitle(deletingCategory.name)} body={copy.categories.deleteEmptyBody}
          confirmLabel={copy.categories.deleteConfirm} cancelLabel={copy.categories.keep}
          onConfirm={() => void remove(deletingCategory, deleteOthers[0].id, 0)} onCancel={cancelDelete}
        />
      )}
    </section>
  );
}
