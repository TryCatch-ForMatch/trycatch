'use client';

import { useId, useState } from 'react';
import { Flag } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Modal } from '@/components/ui/modal';
import { Textarea } from '@/components/ui/textarea';
import { useReportFeedback } from '@/hooks/api/useFeedback';
import { getApiErrorMessage } from '@/lib/axios/get-api-error-message';
import {
  createFeedbackReportSchema,
  type CreateFeedbackReportInput,
} from '@/lib/validations/feedback.schema';

interface ReportFeedbackDialogProps {
  triggerLabel: string;
  /**
   * Texto curto do botão, para espaços apertados (rodapé de cartão). O nome
   * acessível continua sendo `triggerLabel`, que aparece também na dica.
   */
  triggerShortLabel?: string;
  title: string;
  description: string;
  fieldLabel: string;
  submitLabel: string;
  successMessage: string;
  errorMessage: string;
  /** Monta a denúncia com o motivo digitado. */
  buildReport: (reason: string) => CreateFeedbackReportInput;
}

/**
 * Janela de denúncia da seção 7.1 do documento de feedback, usada nos dois
 * momentos: ao avaliar ("Relatar um problema com esta pessoa") e em cada texto
 * recebido ("Denunciar abuso ou desrespeito"). A denúncia vai só para a
 * administração.
 */
export function ReportFeedbackDialog({
  triggerLabel,
  triggerShortLabel,
  title,
  description,
  fieldLabel,
  submitLabel,
  successMessage,
  errorMessage,
  buildReport,
}: Readonly<ReportFeedbackDialogProps>) {
  const fieldId = useId();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const report = useReportFeedback();

  function handleOpenChange(isOpen: boolean) {
    // Fechar no meio do envio deixaria a resposta fechar uma janela reaberta
    // e apagar o novo texto. Vale para Cancelar, Esc, clique fora e o X.
    if (!isOpen && report.isPending) return;
    setOpen(isOpen);
    if (!isOpen) {
      setReason('');
      setError(null);
    }
  }

  function submit() {
    const parsed = createFeedbackReportSchema.safeParse(buildReport(reason));
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Descreva o motivo.');
      return;
    }

    report.mutate(parsed.data, {
      onSuccess: () => {
        toast.success(successMessage);
        handleOpenChange(false);
      },
      onError: (apiError) =>
        toast.error(getApiErrorMessage(apiError, errorMessage)),
    });
  }

  return (
    <Modal
      open={open}
      onOpenChange={handleOpenChange}
      size="sm"
      title={title}
      description={description}
      trigger={
        triggerShortLabel ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label={triggerLabel}
            title={triggerLabel}
            className="h-auto px-2 py-1 text-xs font-normal text-muted-foreground"
          >
            <Flag aria-hidden className="size-3.5" />
            {triggerShortLabel}
          </Button>
        ) : (
          <Button type="button" variant="link" className="h-auto px-0">
            {triggerLabel}
          </Button>
        )
      }
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            disabled={report.isPending}
            onClick={() => handleOpenChange(false)}
          >
            Cancelar
          </Button>
          <Button type="button" onClick={submit} disabled={report.isPending}>
            {report.isPending ? 'Enviando...' : submitLabel}
          </Button>
        </>
      }
    >
      <div className="space-y-2">
        <Label htmlFor={`${fieldId}-reason`}>{fieldLabel}</Label>
        <Textarea
          id={`${fieldId}-reason`}
          value={reason}
          onChange={(event) => {
            setReason(event.target.value);
            setError(null);
          }}
          aria-invalid={!!error}
          className="min-h-[120px] resize-y"
        />
        {error && <p className="text-xs text-destructive">{error}</p>}
      </div>
    </Modal>
  );
}
