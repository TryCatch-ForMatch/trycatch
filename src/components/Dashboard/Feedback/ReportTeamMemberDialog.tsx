'use client';

import type { PendingTeammate } from '@/types/feedback.types';
import { ReportFeedbackDialog } from './ReportFeedbackDialog';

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
  const firstName = teammate.name.split(' ')[0];

  return (
    <ReportFeedbackDialog
      triggerLabel="Relatar um problema com esta pessoa"
      title={`Relatar um problema com ${firstName}`}
      description={`O relato vai só para a administração da plataforma. ${firstName} não fica sabendo, e ele não muda a sua avaliação.`}
      fieldLabel="O que aconteceu?"
      submitLabel="Enviar relato"
      successMessage="Relato enviado. A administração vai analisar."
      errorMessage="Erro ao enviar o relato."
      buildReport={(reason) => ({
        type: 'TEAM_MEMBER',
        projectId,
        reportedUserId: teammate.id,
        reason,
      })}
    />
  );
}
