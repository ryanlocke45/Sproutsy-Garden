import type { HTMLAttributes } from 'react';

export function Card({ className = '', ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`rounded-lg bg-paper shadow-[0_1px_2px_rgba(40,52,36,.06),0_6px_18px_-8px_rgba(40,52,36,.16)] ${className}`} {...rest} />;
}
