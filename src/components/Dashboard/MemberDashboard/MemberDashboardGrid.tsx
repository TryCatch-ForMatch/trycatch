import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface MemberDashboardGridProps {
  /** Coluna principal: Meus Projetos e, depois, a análise dos projetos. */
  readonly main: ReactNode;
  /** Coluna lateral: Meu Portfólio e Reconhecimentos. Vazia, não aparece. */
  readonly aside?: ReactNode;
}

/**
 * Grade do dashboard do membro (#1157, seção 4 de `dashboard-membro.md`):
 * duas colunas a partir de `lg` (8/12 e 4/12) e uma só no celular, na ordem
 * do código: primeiro a principal, depois a lateral. Cada coluna empilha os
 * cards com a altura de cada um, sem amarrar as alturas entre as colunas.
 *
 * Sem nada na lateral, a coluna principal ocupa a largura toda: bloco vazio
 * não é renderizado (regra 4).
 */
export function MemberDashboardGrid({ main, aside }: MemberDashboardGridProps) {
  const hasAside = aside !== undefined && aside !== null && aside !== false;

  return (
    <div
      data-testid="member-dashboard-grid"
      className="grid grid-cols-1 gap-6 lg:grid-cols-12"
    >
      <div
        className={cn(
          'flex min-w-0 flex-col gap-6',
          hasAside ? 'lg:col-span-8' : 'lg:col-span-12'
        )}
      >
        {main}
      </div>

      {hasAside && (
        <aside
          aria-label="Portfólio e reconhecimentos"
          className="flex min-w-0 flex-col gap-6 lg:col-span-4"
        >
          {aside}
        </aside>
      )}
    </div>
  );
}
