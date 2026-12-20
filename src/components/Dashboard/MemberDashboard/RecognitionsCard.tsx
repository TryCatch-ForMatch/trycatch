import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  FEEDBACK_ATTRIBUTE_LABELS,
  FEEDBACK_CONTACT_EMAIL,
} from '@/constants/feedback';
import type { FeedbackSummary } from '@/lib/feedback-summary.service';

interface RecognitionsCardProps {
  readonly summary: FeedbackSummary | null;
}

function plural(count: number, singular: string, pluralForm: string) {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

function portfolioLabel({
  showFeedback,
  portfolioPublic,
  topCorroborations,
}: Pick<
  FeedbackSummary,
  'showFeedback' | 'portfolioPublic' | 'topCorroborations'
>) {
  if (!portfolioPublic) return 'Seu portfólio está privado.';
  if (!showFeedback) return 'Seu feedback não aparece no seu portfólio.';
  // Sem comportamento liberado, o portfólio esconde a seção inteira, sem
  // avisar o visitante; só a dona fica sabendo o porquê, aqui. Avaliação
  // liberada não basta: ela pode vir sem nenhum comportamento (seção 5.6).
  return topCorroborations.length > 0
    ? 'Seu feedback aparece no seu portfólio público.'
    : 'Seu feedback vai aparecer no seu portfólio público quando alguém reconhecer um comportamento seu em uma avaliação liberada.';
}

/**
 * Card "Reconhecimentos" do dashboard do membro (#1163, seção 4.3 de
 * `dashboard-membro.md`): até 3 comportamentos que as equipes mais
 * reconhecem, na ordem do portfólio (seção 5.3 de `feedback-reputacao.md`),
 * com o significado oficial de `FEEDBACK_ATTRIBUTE_LABELS` e o duplo
 * denominador "N pessoas · N projetos" (seção 7.2). Nunca nota, média ou
 * barra. Para quem nunca participou de projeto concluído não aparece.
 *
 * É para acompanhar, não para cobrar: a pendência fica no aviso do topo. Os
 * avisos daqui explicam por que algo ainda não aparece.
 */
export function RecognitionsCard({ summary }: RecognitionsCardProps) {
  if (!summary) return null;

  const { hasWaiting, closedProjects, topCorroborations } = summary;

  return (
    <section
      aria-labelledby="reconhecimentos"
      aria-describedby="reconhecimentos-descricao"
      className="flex flex-col gap-4 rounded-xl border bg-card p-5 text-card-foreground"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2
            id="reconhecimentos"
            className="text-base font-semibold text-foreground"
          >
            Reconhecimentos
          </h2>
          <p
            id="reconhecimentos-descricao"
            className="mt-0.5 text-xs text-muted-foreground"
          >
            O que as equipes destacam sobre você
          </p>
        </div>
        <Award aria-hidden className="size-4 shrink-0 text-primary" />
      </div>

      {topCorroborations.length > 0 ? (
        <ul className="space-y-3">
          {topCorroborations.map(({ attribute, people, projects }) => {
            const { emoji, label, description } =
              FEEDBACK_ATTRIBUTE_LABELS[attribute];
            const peopleLabel = plural(people, 'pessoa', 'pessoas');
            const projectsLabel = plural(projects, 'projeto', 'projetos');
            return (
              <li key={attribute} className="rounded-lg border bg-muted/50 p-3">
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                  <span className="text-xs font-semibold text-foreground">
                    <span aria-hidden className="mr-1.5">
                      {emoji}
                    </span>
                    {label}
                  </span>
                  <span className="shrink-0 text-[11px] font-medium text-primary">
                    <span aria-hidden>
                      {peopleLabel} · {projectsLabel}
                    </span>
                    <span className="sr-only">
                      : confirmado por {peopleLabel} em {projectsLabel}.
                    </span>
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {description}.
                </p>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="rounded-lg border border-dashed p-3 text-xs text-muted-foreground">
          Os comportamentos que as suas equipes reconhecerem em você aparecem
          aqui.
        </p>
      )}

      {(hasWaiting || closedProjects > 0) && (
        <div className="space-y-1.5 text-xs text-foreground">
          {hasWaiting && <p>Avalie a sua equipe para ver o que recebeu.</p>}
          {closedProjects > 0 && (
            <p>
              {closedProjects === 1
                ? 'Em um projeto, o prazo para avaliar a equipe terminou.'
                : `Em ${closedProjects} projetos, o prazo para avaliar a equipe terminou.`}{' '}
              Para ver o que recebeu, peça a liberação pelo e-mail{' '}
              <a
                href={`mailto:${FEEDBACK_CONTACT_EMAIL}`}
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                {FEEDBACK_CONTACT_EMAIL}
              </a>
              , explicando o motivo.
            </p>
          )}
        </div>
      )}

      <Button
        asChild
        variant="outline"
        className="h-auto w-full rounded-lg px-3 py-2 text-xs font-medium"
      >
        <Link href="/dashboard/feedbacks?aba=recebidos">
          Ver todos os feedbacks
          <ArrowRight aria-hidden />
        </Link>
      </Button>

      <p className="text-xs text-muted-foreground">
        {portfolioLabel(summary)}{' '}
        <Link
          href="/dashboard/portfolio"
          className="inline-flex items-center gap-0.5 font-medium text-primary underline-offset-4 hover:underline"
        >
          Configurar portfólio
          <ArrowUpRight aria-hidden className="size-3.5" />
        </Link>
      </p>
    </section>
  );
}
