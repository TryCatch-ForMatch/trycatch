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
 * duas colunas a partir de `lg` (5/8 e 3/8 da largura) e uma só no celular,
 * na ordem do código: primeiro a principal, depois a lateral. As colunas têm
 * a mesma altura: o último card da principal se estica até o fim da lateral
 * (#1163), para não sobrar espaço vazio embaixo dos projetos.
 *
 * Sem nada na lateral, a coluna principal ocupa a largura toda: bloco vazio
 * não é renderizado (regra 4).
 */
export function MemberDashboardGrid({ main, aside }: MemberDashboardGridProps) {
  const hasAside = aside !== undefined && aside !== null && aside !== false;

  return (
    <div
      data-testid="member-dashboard-grid"
      className={cn(
        'grid grid-cols-1 gap-6',
        hasAside && 'lg:grid-cols-[minmax(0,5fr)_minmax(0,3fr)]'
      )}
    >
      <div className="flex min-w-0 flex-col gap-6 [&>:last-child]:flex-1">
        {main}
      </div>

      {hasAside && (
        <aside
          aria-label="Portfólio e reconhecimentos"
          className="flex min-w-0 flex-col gap-6"
        >
          {aside}
        </aside>
      )}
    </div>
  );
}
