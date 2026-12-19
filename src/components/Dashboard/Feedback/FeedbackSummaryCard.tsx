import Link from 'next/link';
import { ArrowUpRight, MessageSquareText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  FEEDBACK_ATTRIBUTE_LABELS,
  FEEDBACK_CONTACT_EMAIL,
} from '@/constants/feedback';
import type { FeedbackSummary } from '@/lib/feedback-summary.service';

interface FeedbackSummaryCardProps {
  summary: FeedbackSummary | null;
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
 * Cartão "Feedbacks" do dashboard do membro (seção 4.3 de
 * `dashboard-membro.md`). É para acompanhar, não para cobrar: as pendências
 * ficam no aviso do topo. Só contagens, em texto, sem barra, nota ou "x de y"
 * (seção 5.4 do documento de feedback). Sem resumo, não mostra nada.
 *
 * "O que as suas equipes mais reconhecem" (#983) mostra até 3 comportamentos
 * com as regras do portfólio (seção 5.3): a ordem vem do servidor. Sem
 * comportamento liberado, a lista não aparece e a linha do portfólio explica
 * que o feedback vai a público quando houver um comportamento reconhecido.
 */
export function FeedbackSummaryCard({
  summary,
}: Readonly<FeedbackSummaryCardProps>) {
  if (!summary) return null;

  const {
    receivedCount,
    receivedProjects,
    givenCount,
    givenProjects,
    hasWaiting,
    closedProjects,
    topCorroborations,
  } = summary;

  return (
    <section
      aria-labelledby="feedback-summary-title"
      className="space-y-4 rounded-xl border bg-card p-4 md:p-5"
    >
      <h2
        id="feedback-summary-title"
        className="flex items-center gap-2 text-lg leading-snug font-medium text-foreground"
      >
        <MessageSquareText aria-hidden className="size-4 text-primary" />
        Feedbacks
      </h2>

      <div className="space-y-1">
        <p className="text-sm leading-normal text-foreground">
          {receivedCount === 0
            ? 'Você ainda não recebeu avaliações.'
            : `Você recebeu ${plural(receivedCount, 'avaliação', 'avaliações')} em ${plural(receivedProjects, 'projeto', 'projetos')}.`}
        </p>
        {hasWaiting && (
          <p className="text-sm leading-normal text-foreground">
            Avalie a sua equipe para ver o que recebeu.
          </p>
        )}
        {closedProjects > 0 && (
          <p className="text-sm leading-normal text-foreground">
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
        {givenCount > 0 && (
          <p className="text-sm leading-normal text-muted-foreground">
            Você enviou {plural(givenCount, 'avaliação', 'avaliações')} em{' '}
            {plural(givenProjects, 'projeto', 'projetos')}.
          </p>
        )}
      </div>

      {topCorroborations.length > 0 && (
        <div className="space-y-2 border-t pt-4">
          <h3 className="text-sm leading-snug font-medium text-foreground">
            O que as suas equipes mais reconhecem
          </h3>
          <ul className="space-y-1.5">
            {topCorroborations.map(({ attribute, people, projects }) => {
              const { emoji, label } = FEEDBACK_ATTRIBUTE_LABELS[attribute];
              const peopleLabel = plural(people, 'pessoa', 'pessoas');
              const projectsLabel = plural(projects, 'projeto', 'projetos');
              return (
                <li
                  key={attribute}
                  className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm leading-normal"
                >
                  <span className="text-foreground">
                    <span aria-hidden className="mr-1.5">
                      {emoji}
                    </span>
                    {label}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    <span aria-hidden>
                      {peopleLabel} · {projectsLabel}
                    </span>
                    <span className="sr-only">
                      : confirmado por {peopleLabel} em {projectsLabel}.
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Sempre empilhado: na coluna lateral do dashboard o cartão é estreito
          demais para o botão e o texto lado a lado (#1157). */}
      <div className="flex flex-col gap-3">
        <Button asChild className="w-fit">
          <Link href="/dashboard/feedbacks?aba=recebidos">
            Ver meus feedbacks
          </Link>
        </Button>
        <p className="text-sm leading-normal text-muted-foreground">
          {portfolioLabel(summary)}{' '}
          <Link
            href="/dashboard/portfolio"
            className="inline-flex items-center gap-0.5 font-medium text-primary underline-offset-4 hover:underline"
          >
            Configurar portfólio
            <ArrowUpRight aria-hidden className="size-3.5" />
          </Link>
        </p>
      </div>
    </section>
  );
}
