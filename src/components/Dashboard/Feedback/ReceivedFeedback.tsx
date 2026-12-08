'use client';

import { useId, type ReactNode } from 'react';
import Link from 'next/link';
import { ArrowUpRight, FolderKanban, Globe, Info, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  FEEDBACK_ATTRIBUTE_LABELS,
  FEEDBACK_CONTACT_EMAIL,
} from '@/constants/feedback';
import {
  useReceivedFeedback,
  useUpdateFeedbackPublication,
} from '@/hooks/api/useFeedback';
import { getApiErrorMessage } from '@/lib/axios/get-api-error-message';
import { cn } from '@/lib/utils';
import type {
  ReceivedFeedbackItem,
  ReceivedFeedbackProject,
} from '@/types/feedback.types';
import { ReportReceivedTextDialog } from './ReportReceivedTextDialog';

const linkClass =
  'inline-flex items-center gap-0.5 font-medium text-primary underline-offset-4 hover:underline';

function formatDate(isoDate: string) {
  return new Date(isoDate).toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
  });
}

function receivedLabel(count: number) {
  return count === 1
    ? 'Você recebeu 1 avaliação neste projeto.'
    : `Você recebeu ${count} avaliações neste projeto.`;
}

function StatusBox({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="space-y-3 rounded-xl border bg-card p-4 text-sm text-foreground">
      {children}
    </div>
  );
}

// Só texto: sem barra nem "x de y" (seção 5.4 do documento de feedback).
function WaitingMessage({
  project,
}: Readonly<{ project: ReceivedFeedbackProject }>) {
  const remaining = project.remainingToRelease;
  const colleagues = remaining === 1 ? '1 colega' : `${remaining} colegas`;

  return (
    <StatusBox>
      <p>
        Avalie mais {colleagues}
        {project.windowClosesAt
          ? ` até ${formatDate(project.windowClosesAt)}`
          : ''}{' '}
        para ver o que recebeu.
      </p>
      <Button asChild size="sm">
        <Link href="/dashboard/feedbacks?aba=pendentes">Avaliar a equipe</Link>
      </Button>
    </StatusBox>
  );
}

function ClosedMessage({
  project,
}: Readonly<{ project: ReceivedFeedbackProject }>) {
  return (
    <StatusBox>
      <p>
        O prazo para avaliar a equipe terminou
        {project.windowClosesAt
          ? ` em ${formatDate(project.windowClosesAt)}`
          : ''}
        . Para ver o que recebeu, peça a liberação pelo e-mail{' '}
        <a href={`mailto:${FEEDBACK_CONTACT_EMAIL}`} className={linkClass}>
          {FEEDBACK_CONTACT_EMAIL}
        </a>
        , explicando por que não avaliou a equipe.
      </p>
    </StatusBox>
  );
}

const VISIBILITY_OPTIONS = [
  { published: false, label: 'Privado', Icon: Lock },
  { published: true, label: 'Público', Icon: Globe },
] as const;

/**
 * Quem vê o texto: só a pessoa (Privado) ou também o portfólio (Público). A
 * escolha é só de quem recebeu (seção 6.3 do documento de feedback).
 */
function TextVisibility({
  feedback,
}: Readonly<{ feedback: ReceivedFeedbackItem }>) {
  const publication = useUpdateFeedbackPublication();

  function handleChange(published: boolean) {
    publication.mutate(
      { id: feedback.id, published },
      {
        onSuccess: () =>
          toast.success(
            published
              ? 'Texto publicado no seu portfólio.'
              : 'Texto retirado do seu portfólio.'
          ),
        onError: (error) =>
          toast.error(
            getApiErrorMessage(error, 'Erro ao atualizar a publicação.')
          ),
      }
    );
  }

  return (
    <fieldset className="inline-flex w-fit rounded-lg border bg-muted p-0.5">
      <legend className="sr-only">Quem vê este texto</legend>
      {VISIBILITY_OPTIONS.map(({ published, label, Icon }) => {
        const active = feedback.publishedByReceiver === published;
        return (
          <button
            key={label}
            type="button"
            aria-pressed={active}
            disabled={publication.isPending}
            onClick={() => {
              if (!active) handleChange(published);
            }}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60',
              active
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Icon aria-hidden className="size-3.5" />
            {label}
          </button>
        );
      })}
    </fieldset>
  );
}

// Sem data e sem numeração: ajudariam a descobrir quem escreveu cada texto.
function ReceivedItem({
  feedback,
}: Readonly<{ feedback: ReceivedFeedbackItem }>) {
  return (
    <li className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-xs">
      {feedback.comment && <TextVisibility feedback={feedback} />}

      {feedback.attributes.length > 0 ? (
        <ul aria-label="Comportamentos" className="flex flex-wrap gap-1.5">
          {feedback.attributes.map((attribute) => {
            const { emoji, label } = FEEDBACK_ATTRIBUTE_LABELS[attribute];
            return (
              <li key={attribute}>
                <Badge
                  variant="secondary"
                  className="gap-1.5 rounded-full bg-primary/5 font-normal"
                >
                  <span aria-hidden>{emoji}</span>
                  {label}
                </Badge>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">
          Nenhum comportamento marcado nesta avaliação.
        </p>
      )}

      {feedback.comment && (
        <>
          <p className="text-sm whitespace-pre-line text-foreground">
            {feedback.comment}
          </p>
          <div className="mt-auto flex justify-end border-t pt-2">
            <ReportReceivedTextDialog feedbackId={feedback.id} />
          </div>
        </>
      )}
    </li>
  );
}

function ReceivedProject({
  project,
}: Readonly<{ project: ReceivedFeedbackProject }>) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="space-y-4 rounded-2xl border bg-muted/30 p-4 md:p-5"
    >
      <header className="flex items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <FolderKanban aria-hidden className="size-4" />
        </span>
        <div className="space-y-0.5">
          <h3
            id={headingId}
            className="text-base leading-tight font-semibold text-foreground"
          >
            {project.projectName}
          </h3>
          <p className="text-sm text-muted-foreground">
            {receivedLabel(project.receivedCount)}
          </p>
        </div>
      </header>

      {project.status === 'WAITING' && <WaitingMessage project={project} />}
      {project.status === 'CLOSED' && <ClosedMessage project={project} />}
      {project.status === 'RELEASED' && (
        <ul className="grid gap-3 md:grid-cols-2">
          {project.feedbacks.map((feedback) => (
            <ReceivedItem key={feedback.id} feedback={feedback} />
          ))}
        </ul>
      )}
    </section>
  );
}

/**
 * Aba "Recebidos" de `/dashboard/feedbacks` (seção 10.2 do documento de
 * feedback). Antes da liberação, a API manda só a contagem e o que falta; a
 * autoria nunca chega aqui.
 */
export function ReceivedFeedback() {
  const { projects, isLoading, error, refetch } = useReceivedFeedback();

  if (isLoading) {
    return <p className="text-muted-foreground">Carregando avaliações...</p>;
  }

  if (error) {
    return (
      <div role="alert" className="space-y-3">
        <p className="text-sm text-destructive">
          {getApiErrorMessage(
            error,
            'Erro ao carregar as avaliações recebidas.'
          )}
        </p>
        <Button type="button" variant="outline" onClick={() => refetch()}>
          Tentar de novo
        </Button>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <p className="text-muted-foreground">
        Você ainda não recebeu avaliações. Quando um projeto de que você
        participou for concluído e a equipe avaliar, elas aparecem aqui.
      </p>
    );
  }

  return (
    <div className="space-y-8">
      <p
        role="note"
        className="flex gap-2 rounded-xl border bg-muted/40 p-3 text-sm text-muted-foreground"
      >
        <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
        <span>
          Os textos que você publicar aparecem no seu portfólio, sem o nome de
          quem escreveu, quando a seção Feedback estiver ligada em{' '}
          <Link href="/dashboard/portfolio" className={linkClass}>
            Meu portfólio
            <ArrowUpRight aria-hidden className="size-3.5" />
          </Link>
          .
        </span>
      </p>
      {projects.map((project) => (
        <ReceivedProject key={project.projectId} project={project} />
      ))}
    </div>
  );
}
