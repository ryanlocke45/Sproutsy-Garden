import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { copy } from '@/copy';
import { discardHeld, heldEntries, OUTBOX_CHANGED, retryHeld, type OutboxEntry } from '@/lib/local/outbox';
import { drainOutbox } from '@/lib/local/sync';
import { realRemote } from '@/lib/supabase';
import { hrefFor } from '@/lib/route';
import { logKind } from '@/lib/safeLog';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { ConfirmHold } from '@/ui/ConfirmHold';
import { EmptyState } from '@/ui/EmptyState';

function useHeld(): OutboxEntry[] {
  const [held, setHeld] = useState<OutboxEntry[]>([]);
  useEffect(() => {
    let alive = true;
    const read = () => { heldEntries().then((h) => { if (alive) setHeld(h); }).catch((e: unknown) => logKind('held: read', e)); };
    read();
    window.addEventListener(OUTBOX_CHANGED, read);
    return () => { alive = false; window.removeEventListener(OUTBOX_CHANGED, read); };
  }, []);
  return held;
}

/** The notice at the top of every screen while changes are held on the device. */
export function HeldNotice() {
  const held = useHeld();
  if (held.length === 0) return null;
  return (
    <a href={hrefFor('held')} className="mt-3 flex min-h-12 items-center gap-3 rounded-md border border-attention/30 bg-attention/10 px-4 py-2.5 text-attention">
      <AlertTriangle size={20} className="flex-none" aria-hidden="true" />
      <span className="flex-1">
        <span className="block text-small font-semibold">{copy.held.notice(held.length)}</span>
        <span className="block text-caption">{copy.held.noticeHint}</span>
      </span>
    </a>
  );
}

function describe(e: OutboxEntry): string {
  const op = e.op;
  const what = op.kind === 'upsert' || op.kind === 'update' || op.kind === 'delete' ? copy.held.kind[op.table] : copy.held.kind[op.kind];
  return `${what}: ${copy.held.action[op.kind]}`;
}

export default function HeldChanges() {
  const held = useHeld();
  const [discarding, setDiscarding] = useState<number | null>(null);

  const tryAgain = useCallback(async () => {
    try {
      await retryHeld();
      await drainOutbox(realRemote);
    } catch (err) { logKind('held: try again', err); }
  }, []);

  const discard = async () => {
    const id = discarding;
    setDiscarding(null);
    if (id === null) return;
    try { await discardHeld(id); } catch (err) { logKind('held: discard', err); }
  };

  return (
    <section className="pt-4">
      <a href={hrefFor('home')} className="inline-flex min-h-11 items-center text-small font-semibold text-leaf-700">{copy.held.back}</a>
      <h1 className="font-display text-title font-medium text-leaf-900">{copy.held.title}</h1>
      {held.length === 0 ? (
        <EmptyState title={copy.held.empty} />
      ) : (
        <>
          <p className="mb-4 text-small text-muted">{copy.held.intro}</p>
          <Button block variant="primary" onClick={() => void tryAgain()}>{copy.held.tryAgain}</Button>
          <Card className="mt-4 divide-y divide-leaf-700/10">
            {held.map((e) => (
              <div key={e.id} className="flex items-center justify-between gap-3 p-3.5">
                <span className="text-small">{describe(e)}</span>
                <Button variant="ghost" onClick={() => setDiscarding(e.id)}>{copy.held.discard}</Button>
              </div>
            ))}
          </Card>
        </>
      )}
      {discarding !== null && (
        <ConfirmHold
          title={copy.held.discardTitle} body={copy.held.discardBody} confirmLabel={copy.held.discardConfirm}
          cancelLabel={copy.held.keep} onConfirm={() => void discard()} onCancel={() => setDiscarding(null)}
        />
      )}
    </section>
  );
}
