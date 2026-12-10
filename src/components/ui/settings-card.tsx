import React from 'react';
import { Card } from '@/components/ui/card';

export function SettingsCard({ children }: { children: React.ReactNode }) {
  return (
    <Card className="gap-0 overflow-hidden py-0 shadow-none">{children}</Card>
  );
}

/**
 * Cabeçalho dos cartões de configuração: ícone numa caixa com a cor
 * primária, título (`h2`) e descrição opcional. Os tamanhos de texto são
 * explícitos porque o `globals.css` estiliza `h2` e `p` com tamanhos grandes.
 */
export function SettingsCardHeader({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 border-b border-border bg-muted/40 px-5 py-4">
      <span
        aria-hidden
        className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary [&_svg]:size-4"
      >
        {icon}
      </span>
      <div className="min-w-0">
        <h2 className="text-base leading-snug font-semibold text-foreground">
          {title}
        </h2>
        {description && (
          <p className="mt-0.5 text-sm leading-normal text-muted-foreground">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}
