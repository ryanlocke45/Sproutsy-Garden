import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp, CloudOff, GripVertical, Pencil } from 'lucide-react';
import { copy } from '@/copy';
import { useGarden } from '@/lib/garden';
import { CategoryError } from '@/lib/gardenActions';
import { hrefFor } from '@/lib/route';
import { logKind } from '@/lib/safeLog';
import { useOnline } from '@/lib/useOnline';
import type { Category } from '@/lib/types';
import { Card } from '@/ui/Card';
import { AddRoom } from './categories/AddRoom';
import { DeleteRoomSheet } from './categories/DeleteRoomSheet';
import { EditRoomSheet } from './categories/EditRoomSheet';
import { sameOrder, useDragOrder } from './categories/useDragOrder';

const ICON_BUTTON = 'grid h-11 w-11 flex-none place-items-center rounded-full text-leaf-800 hover:bg-leaf-50 disabled:cursor-not-allowed disabled:opacity-30';

function errorText(err: unknown): string {
  if (err instanceof CategoryError) return copy.categories.errors[err.kind];
  logKind('rooms: save', err);
  return copy.categories.errors.failed;
}

/** The Rooms screen: the household's rooms in house order, reordered, renamed, added and deleted (with their plants moved). */
export default function CategoriesScreen() {
  const { categories, plants, actions } = useGarden();
  const online = useOnline();
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [optimistic, setOptimistic] = useState<string[] | null>(null);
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
  const drop = useCallback((order: string[], movedId: string) => { void reorder(order, movedId); }, [reorder]);
  const { drag, startDrag } = useDragOrder(list, drop);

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

  const move = (id: string, dir: 'up' | 'down') => {
    const i = shown.indexOf(id);
    const j = dir === 'up' ? i - 1 : i + 1;
    if (i < 0 || j < 0 || j >= shown.length) return;
    const next = [...shown];
    [next[i], next[j]] = [next[j], next[i]];
    pendingFocus.current = { id, dir };
    void reorder(next, id);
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
      {/* Always present, so going offline is read out; words only. Empty (and hidden) while online. */}
      <p role="status" data-testid="rooms-connection" className={online ? 'sr-only' : 'flex items-center gap-2 rounded-md bg-leaf-50 p-3 text-small text-leaf-800'}>
        {!online && <><CloudOff size={18} className="flex-none" aria-hidden="true" />{copy.categories.offlineNote}</>}
      </p>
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
                <span data-testid="drag-handle" aria-hidden="true" onPointerDown={(e) => startDrag(e, id, shown)}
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
        <EditRoomSheet
          key={editingCategory.id} category={editingCategory} categories={categories} onClose={closeEdit}
          onSave={(patch) => save(editingCategory.id, patch)}
          onDelete={() => { setEditing(null); setDeleting(editingCategory.id); }}
        />
      )}
      {deletingCategory && deleteOthers.length > 0 && (
        <DeleteRoomSheet category={deletingCategory} others={deleteOthers} count={deleteCount} onCancel={cancelDelete}
          onConfirm={(to) => void remove(deletingCategory, to, deleteCount)} />
      )}
    </section>
  );
}
