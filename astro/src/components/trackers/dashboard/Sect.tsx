import type { ReactNode } from 'react';

/** A titled part of a sheet. */
export default function Sect({ title, className, children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <div className={className ? `sect ${className}` : 'sect'}>
      <h4>{title}</h4>
      {children}
    </div>
  );
}
