import type { ReactNode } from 'react';

export function EmptyState({ icon, title, hint, children }: { icon?: ReactNode; title: string; hint?: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      {icon && <div className="mb-4 grid h-16 w-16 place-items-center rounded-pill bg-leaf-100 text-leaf-700" aria-hidden="true">{icon}</div>}
      <p className="font-display text-heading font-medium text-leaf-900">{title}</p>
      {hint && <p className="mt-2 max-w-sm text-small text-muted">{hint}</p>}
      {children}
    </div>
  );
}
