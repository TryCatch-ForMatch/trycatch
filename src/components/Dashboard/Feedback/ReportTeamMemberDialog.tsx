'use client';

import { useId, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Modal } from '@/components/ui/modal';
import { Textarea } from '@/components/ui/textarea';
import { useReportFeedback } from '@/hooks/api/useFeedback';
import { getApiErrorMessage } from '@/lib/axios/get-api-error-message';
import { createFeedbackReportSchema } from '@/lib/validations/feedback.schema';
import type { PendingTeammate } from '@/types/feedback.types';

interface ReportTeamMemberDialogProps {
  projectId: string;
  teammate: PendingTeammate;
}

/**
 * "Relatar um problema com esta pessoa" (seção 7.1 do documento de feedback):
 * aviso privado à administração, que não aparece para a pessoa relatada nem
 * afeta a avaliação.
 */
export function ReportTeamMemberDialog({
  projectId,
  teammate,
}: Readonly<ReportTeamMemberDialogProps>) {
  const fieldId = useId();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const report = useReportFeedback();
  const firstName = teammate.name.split(' ')[0];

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
    const parsed = createFeedbackReportSchema.safeParse({
      type: 'TEAM_MEMBER',
      projectId,
      reportedUserId: teammate.id,
      reason,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Descreva o motivo.');
      return;
    }

    report.mutate(parsed.data, {
      onSuccess: () => {
        toast.success('Relato enviado. A administração vai analisar.');
        handleOpenChange(false);
      },
      onError: (apiError) =>
        toast.error(getApiErrorMessage(apiError, 'Erro ao enviar o relato.')),
    });
  }

  return (
    <Modal
      open={open}
      onOpenChange={handleOpenChange}
      size="sm"
      title={`Relatar um problema com ${firstName}`}
      description={`O relato vai só para a administração da plataforma. ${firstName} não fica sabendo, e ele não muda a sua avaliação.`}
      trigger={
        <Button type="button" variant="link" className="h-auto px-0">
          Relatar um problema com esta pessoa
        </Button>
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
            {report.isPending ? 'Enviando...' : 'Enviar relato'}
          </Button>
        </>
      }
    >
      <div className="space-y-2">
        <Label htmlFor={`${fieldId}-reason`}>O que aconteceu?</Label>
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
