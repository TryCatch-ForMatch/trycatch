import type { ReactNode } from 'react';

/** Selo da stack no card "Meus projetos": o mesmo nos projetos e nas vagas. */
export function StackBadge({ children }: { readonly children: ReactNode }) {
  return (
    <span className="rounded-full bg-primary-light px-2.5 py-0.5 text-xs font-medium text-primary">
      {children}
    </span>
  );
}
