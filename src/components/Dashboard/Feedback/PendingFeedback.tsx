'use client';

import { useState } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { FEEDBACK_NOTICES } from '@/constants/feedback';
import {
  useIsSendingFeedback,
  usePendingFeedback,
} from '@/hooks/api/useFeedback';
import { getApiErrorMessage } from '@/lib/axios/get-api-error-message';
import type { PendingFeedbackProject } from '@/types/feedback.types';
import { FeedbackForm } from './FeedbackForm';

function formatDate(isoDate: string) {
  return new Date(isoDate).toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
  });
}

// Só texto: nada de barra ou contagem "x de y", que sugere algo a completar
// (seção 5.4 do documento de feedback).
function releaseMessage(project: PendingFeedbackProject) {
  if (project.remainingToRelease === 0) {
    return 'Você já avaliou o suficiente para ver as avaliações que recebeu neste projeto.';
  }
  return project.remainingToRelease === 1
    ? 'Falta 1 avaliação para você ver as que recebeu neste projeto.'
    : `Faltam ${project.remainingToRelease} avaliações para você ver as que recebeu neste projeto.`;
}

interface PendingProjectCardProps {
  project: PendingFeedbackProject;
  /** Formulário aberto na lista inteira, no formato `projectId:teammateId`. */
  openFormKey: string | null;
  onOpenFormChange: (key: string | null) => void;
  /** Durante um envio, nenhum formulário abre nem fecha. */
  locked: boolean;
}

function PendingProjectCard({
  project,
  openFormKey,
  onOpenFormChange,
  locked,
}: Readonly<PendingProjectCardProps>) {
  return (
    <Card>
      <CardHeader className="space-y-1">
        <h3 className="text-lg leading-none font-semibold text-foreground">
          {project.projectName}
        </h3>
        <p className="text-sm font-medium text-foreground">
          Avalie até {formatDate(project.windowClosesAt)}
        </p>
        <p className="text-sm text-muted-foreground">
          {releaseMessage(project)}
        </p>
      </CardHeader>

      <CardContent>
        <ul className="divide-y divide-border">
          {project.pending.map((teammate) => {
            const formKey = `${project.projectId}:${teammate.id}`;
            const isOpen = openFormKey === formKey;
            const formId = `feedback-form-${project.projectId}-${teammate.id}`;

            return (
              <li key={teammate.id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar name={teammate.name} src={teammate.avatar} />
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">
                        {teammate.name}
                      </p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {teammate.stacks.map((stack) => (
                          <Badge key={stack} variant="secondary">
                            {stack}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant={isOpen ? 'outline' : 'default'}
                    aria-expanded={isOpen}
                    aria-controls={formId}
                    disabled={locked}
                    onClick={() => onOpenFormChange(isOpen ? null : formKey)}
                  >
                    {isOpen
                      ? 'Fechar'
                      : `Avaliar ${teammate.name.split(' ')[0]}`}
                  </Button>
                </div>

                {isOpen && (
                  <div id={formId} className="mt-4 rounded-lg bg-muted/30 p-4">
                    <FeedbackForm
                      projectId={project.projectId}
                      teammate={teammate}
                      onSent={() => onOpenFormChange(null)}
                    />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}

/** Aba "Pendentes" de `/dashboard/feedbacks` (seção 10.1). */
export function PendingFeedback() {
  const { projects, isLoading, error, refetch } = usePendingFeedback();
  const sending = useIsSendingFeedback();
  // Um formulário aberto por vez na lista inteira, não por projeto.
  const [openFormKey, setOpenFormKey] = useState<string | null>(null);

  if (isLoading) {
    return <p className="text-muted-foreground">Carregando avaliações...</p>;
  }

  if (error) {
    return (
      <div role="alert" className="space-y-3">
        <p className="text-sm text-destructive">
          {getApiErrorMessage(
            error,
            'Erro ao carregar as avaliações pendentes.'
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
        Nenhuma avaliação pendente. Quando um projeto de que você participou for
        concluído, a sua equipe aparece aqui para você avaliar.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <p
        role="note"
        className="rounded-lg border border-primary/30 bg-primary/5 p-4 text-sm text-foreground"
      >
        {FEEDBACK_NOTICES.window}
      </p>
      {projects.map((project) => (
        <PendingProjectCard
          key={project.projectId}
          project={project}
          openFormKey={openFormKey}
          onOpenFormChange={setOpenFormKey}
          locked={sending}
        />
      ))}
    </div>
  );
}
