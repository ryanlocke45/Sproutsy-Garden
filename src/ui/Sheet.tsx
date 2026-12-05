import { useEffect, useRef, type ReactNode } from 'react';
import { copy } from '@/copy';

/** A bottom sheet on phones and a centred panel on wide screens. Escape or a tap outside closes it. */
export function Sheet({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); previous?.focus?.(); };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <button type="button" aria-label={copy.common.close} tabIndex={-1} onClick={onClose} className="absolute inset-0 bg-[rgba(24,34,27,.48)]" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className="relative max-h-[90dvh] w-full max-w-[560px] overflow-y-auto rounded-t-xl bg-paper px-5 pt-2.5 shadow-[0_-10px_40px_-12px_rgba(0,0,0,.3)] outline-none sm:rounded-xl"
        style={{ paddingBottom: 'calc(24px + env(safe-area-inset-bottom))' }}
      >
        <span className="mx-auto mb-4 block h-[5px] w-10 rounded-sm bg-leaf-700/20" aria-hidden="true" />
        {children}
      </div>
    </div>
  );
}
