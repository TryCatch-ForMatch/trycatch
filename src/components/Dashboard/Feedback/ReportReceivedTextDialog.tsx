'use client';

import { ReportFeedbackDialog } from './ReportFeedbackDialog';

/**
 * "Denunciar abuso ou desrespeito" (seção 7.1 do documento de feedback): pede
 * à administração a apuração de um texto recebido. Quem escreveu não é avisado.
 */
export function ReportReceivedTextDialog({
  feedbackId,
}: Readonly<{ feedbackId: string }>) {
  return (
    <ReportFeedbackDialog
      triggerLabel="Denunciar abuso ou desrespeito"
      triggerShortLabel="Denunciar"
      title="Denunciar este texto"
      description="A denúncia vai só para a administração, que analisa o texto. Quem escreveu não fica sabendo que você denunciou."
      fieldLabel="Por que este texto é abusivo ou desrespeitoso?"
      submitLabel="Enviar denúncia"
      successMessage="Denúncia enviada. A administração vai analisar."
      errorMessage="Erro ao enviar a denúncia."
      buildReport={(reason) => ({
        type: 'RECEIVED_TEXT',
        feedbackId,
        reason,
      })}
    />
  );
}
