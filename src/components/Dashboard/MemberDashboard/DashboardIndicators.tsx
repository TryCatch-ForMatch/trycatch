import type { ReactNode } from 'react';
import Link from 'next/link';
import { Award, CheckCircle2, Globe, Lock, Rocket } from 'lucide-react';
import type { DashboardSummary } from '@/lib/dashboard.service';

interface DashboardIndicatorsProps {
  readonly summary: DashboardSummary;
}

function plural(count: number, singular: string, pluralForm: string) {
  return count === 1 ? singular : pluralForm;
}

interface IndicatorProps {
  readonly label: string;
  readonly icon: ReactNode;
  /** Número ou palavra em destaque. */
  readonly value: string;
  /** Complemento do valor, em letra menor ("ativos", "entregues"). */
  readonly unit?: string;
  /** Frase completa lida pelo leitor de tela no lugar do valor e do complemento. */
  readonly srText: string;
  readonly hint: ReactNode;
}

function Indicator({ label, icon, value, unit, srText, hint }: IndicatorProps) {
  return (
    <li className="flex flex-col justify-between gap-3 rounded-xl border bg-card p-4 text-card-foreground">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">
          {label}
        </span>
        <span aria-hidden className="text-primary">
          {icon}
        </span>
      </div>
      <div>
        <p className="text-2xl leading-none font-semibold text-foreground">
          <span aria-hidden>
            {value}
            {unit && (
              <span className="ml-1 text-sm font-medium text-muted-foreground">
                {unit}
              </span>
            )}
          </span>
          <span className="sr-only">{srText}</span>
        </p>
        <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>
      </div>
    </li>
  );
}

/**
 * Linha de indicadores do dashboard do membro (#1159), com os números de
 * `getDashboardSummary` (#631). Só dados da própria pessoa, sem percentual,
 * barra de progresso ou comparação (seções 3.2, 6 e 9 de `dashboard-membro.md`).
 */
export function DashboardIndicators({ summary }: DashboardIndicatorsProps) {
  const { projectsInProgress, projectsCompleted, behaviors, portfolioPublic } =
    summary;

  return (
    <section aria-labelledby="dashboard-indicators-title">
      <h2 id="dashboard-indicators-title" className="sr-only">
        Resumo
      </h2>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Indicator
          label="Projetos em andamento"
          icon={<Rocket className="size-4" />}
          value={String(projectsInProgress)}
          unit={plural(projectsInProgress, 'ativo', 'ativos')}
          srText={`${projectsInProgress} ${plural(projectsInProgress, 'projeto em andamento', 'projetos em andamento')}.`}
          hint="Criados ou assumidos por você"
        />
        <Indicator
          label="Projetos concluídos"
          icon={<CheckCircle2 className="size-4" />}
          value={String(projectsCompleted)}
          unit={plural(projectsCompleted, 'entregue', 'entregues')}
          srText={`${projectsCompleted} ${plural(projectsCompleted, 'projeto concluído', 'projetos concluídos')}.`}
          hint="Criados ou assumidos por você"
        />
        <Indicator
          label="Comportamentos reconhecidos"
          icon={<Award className="size-4" />}
          value={String(behaviors.count)}
          unit={plural(behaviors.count, 'comportamento', 'comportamentos')}
          srText={
            behaviors.count === 0
              ? 'Nenhum comportamento reconhecido ainda.'
              : `${behaviors.count} ${plural(behaviors.count, 'comportamento reconhecido', 'comportamentos reconhecidos')} em ${behaviors.projects} ${plural(behaviors.projects, 'projeto', 'projetos')}.`
          }
          hint={
            behaviors.count === 0
              ? 'Aparecem quando uma avaliação liberada reconhecer um comportamento seu'
              : `Em ${behaviors.projects} ${plural(behaviors.projects, 'projeto', 'projetos')}`
          }
        />
        <Indicator
          label="Portfólio"
          icon={
            portfolioPublic ? (
              <Globe className="size-4" />
            ) : (
              <Lock className="size-4" />
            )
          }
          value={portfolioPublic ? 'Público' : 'Privado'}
          srText={
            portfolioPublic
              ? 'Seu portfólio está público.'
              : 'Seu portfólio está privado.'
          }
          hint={
            <Link
              href="/dashboard/portfolio"
              className="font-medium text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              Configurar portfólio
            </Link>
          }
        />
      </ul>
    </section>
  );
}
