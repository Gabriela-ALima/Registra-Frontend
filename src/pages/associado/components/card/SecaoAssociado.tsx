import type { ReactNode } from 'react';

interface SecaoAssociadoProps {
  children: ReactNode;
  className?: string;
}

export function SecaoAssociado({ children, className = '' }: SecaoAssociadoProps) {
  return (
    <section
      className={`bg-white rounded-lg border border-slate-200/80 p-6 ${className}`}
    >
      {children}
    </section>
  );
}