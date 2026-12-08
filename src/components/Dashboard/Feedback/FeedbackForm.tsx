'use client';

import { useId, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ConfirmModal } from '@/components/ui/modal';
import {
  FEEDBACK_ATTRIBUTE_LABELS,
  FEEDBACK_NOTICES,
} from '@/constants/feedback';
import { useSendFeedback } from '@/hooks/api/useFeedback';
import { getApiErrorMessage } from '@/lib/axios/get-api-error-message';
import { cn } from '@/lib/utils';
import {
  FEEDBACK_ATTRIBUTES,
  FEEDBACK_MAX_ATTRIBUTES,
  createFeedbackSchema,
  type FeedbackAttribute,
} from '@/lib/validations/feedback.schema';
import type { PendingTeammate } from '@/types/feedback.types';
import { ReportTeamMemberDialog } from './ReportTeamMemberDialog';

interface FeedbackFormProps {
  projectId: string;
  teammate: PendingTeammate;
  onSent?: () => void;
}

/**
 * Avaliação de um colega: até 3 comportamentos (ou nenhum) e texto opcional
 * (seções 5 e 10.1 do documento de feedback). Quem recebe decide se publica o
 * texto no portfólio (seção 6.3). Sem nota, estrela ou barra (seção 5.4).
 */
export function FeedbackForm({
  projectId,
  teammate,
  onSent,
}: Readonly<FeedbackFormProps>) {
  const fieldId = useId();
  const [attributes, setAttributes] = useState<FeedbackAttribute[]>([]);
  const [comment, setComment] = useState('');
  const [confirming, setConfirming] = useState(false);
  const sendFeedback = useSendFeedback();

  const firstName = teammate.name.split(' ')[0];
  const limitReached = attributes.length >= FEEDBACK_MAX_ATTRIBUTES;

  function toggleAttribute(attribute: FeedbackAttribute) {
    setAttributes((current) =>
      current.includes(attribute)
        ? current.filter((item) => item !== attribute)
        : [...current, attribute]
    );
  }

  function send() {
    setConfirming(false);

    const parsed = createFeedbackSchema.safeParse({
      projectId,
      toUserId: teammate.id,
      attributes,
      comment,
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? 'Confira a avaliação.');
      return;
    }

    sendFeedback.mutate(parsed.data, {
      onSuccess: () => {
        toast.success(`Avaliação de ${firstName} enviada.`);
        onSent?.();
      },
      onError: (error) =>
        toast.error(getApiErrorMessage(error, 'Erro ao enviar a avaliação.')),
    });
  }

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        setConfirming(true);
      }}
    >
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-foreground">
          O que você viu {firstName} fazer no projeto?
        </legend>
        <p className="text-xs text-muted-foreground">
          Escolha até {FEEDBACK_MAX_ATTRIBUTES} comportamentos, ou nenhum.
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {FEEDBACK_ATTRIBUTES.map((attribute) => {
            const { emoji, label, description } =
              FEEDBACK_ATTRIBUTE_LABELS[attribute];
            const selected = attributes.includes(attribute);

            return (
              <Button
                key={attribute}
                type="button"
                variant="outline"
                aria-pressed={selected}
                disabled={!selected && limitReached}
                onClick={() => toggleAttribute(attribute)}
                className={cn(
                  'h-auto items-start justify-start gap-3 rounded-lg p-3 text-left font-normal whitespace-normal disabled:cursor-not-allowed',
                  selected && 'border-primary bg-primary/5 hover:bg-primary/10'
                )}
              >
                <span aria-hidden className="text-lg leading-none">
                  {emoji}
                </span>
                <span>
                  <span className="block text-sm font-medium text-foreground">
                    {label}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {description}
                  </span>
                </span>
              </Button>
            );
          })}
        </div>
      </fieldset>

      <div className="space-y-2">
        <Label htmlFor={`${fieldId}-comment`}>
          Feedback para {firstName} (opcional)
        </Label>
        <p className="text-xs text-muted-foreground">
          O que poderia ter sido melhor, o que travou, o que observar no próximo
          projeto. {firstName} pode escolher mostrar este texto no portfólio,
          sem o seu nome.
        </p>
        <Textarea
          id={`${fieldId}-comment`}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          className="min-h-[120px] resize-y"
        />
      </div>

      <ul className="space-y-1 text-xs text-muted-foreground">
        <li>{FEEDBACK_NOTICES.identity}</li>
        <li>{FEEDBACK_NOTICES.noEdit}</li>
        <li>{FEEDBACK_NOTICES.accountDeletion}</li>
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <ReportTeamMemberDialog projectId={projectId} teammate={teammate} />
        <Button type="submit" disabled={sendFeedback.isPending}>
          {sendFeedback.isPending ? 'Enviando...' : 'Enviar avaliação'}
        </Button>
      </div>

      <ConfirmModal
        open={confirming}
        title={`Enviar a avaliação de ${firstName}?`}
        description={FEEDBACK_NOTICES.noEdit}
        confirmLabel="Enviar"
        onConfirm={send}
        onCancel={() => setConfirming(false)}
      />
    </form>
  );
}
