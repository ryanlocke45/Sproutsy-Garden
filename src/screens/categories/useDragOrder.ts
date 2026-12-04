import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from 'react';

export type Drag = { id: string; pointerId: number; start: string[]; order: string[] };

const sameOrder = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);

/**
 * Reordering a list by dragging a row's handle, with pointer events (mouse, touch and pen; no drag library, ruling
 * R21). The rows are the elements with `data-room-id` inside `list`. Listening on the window keeps the drag going when
 * the list re-renders the row under the finger. `onDrop` gets the new order when it changed; a cancelled pointer
 * (pointercancel) changes nothing. The up and down buttons on each row do the same for keyboards and screen readers.
 */
export function useDragOrder(list: RefObject<HTMLElement | null>, onDrop: (order: string[], movedId: string) => void) {
  const [drag, setDrag] = useState<Drag | null>(null);
  const dragRef = useRef<Drag | null>(null);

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
      if (keep && !sameOrder(d.order, d.start)) onDrop(d.order, d.id);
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
  }, [dragging, list, onDrop]);

  /** Starts dragging row `id` from `order` (the order shown now); the main mouse button, a finger or a pen. */
  const startDrag = useCallback((e: ReactPointerEvent, id: string, order: string[]) => {
    if (dragRef.current || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault();
    const d = { id, pointerId: e.pointerId, start: order, order };
    dragRef.current = d;
    setDrag(d);
  }, []);

  return { drag, startDrag };
}

export { sameOrder };
