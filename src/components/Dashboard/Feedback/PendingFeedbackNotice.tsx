import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { FEEDBACK_NOTICES } from '@/constants/feedback';
import type { PendingProject } from '@/lib/feedback-pending.service';

interface PendingFeedbackNoticeProps {
  projects: Pick<PendingProject, 'windowClosesAt' | 'pending'>[];
}

// Renderizado no servidor: sem o fuso fixo, a data sairia no fuso do servidor
// (UTC na Vercel) e poderia mostrar o dia seguinte para quem está no Brasil.
function formatDate(date: Date) {
  return date.toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
    timeZone: 'America/Sao_Paulo',
  });
}

/**
 * Pendência de avaliação no dashboard do membro (seções 8 e 10.1 do documento
 * de feedback). Mostra só o que a própria pessoa deve e só em texto, sem barra
 * nem "x de y" (seção 5.4). Sem pendência, não mostra nada.
 */
export function PendingFeedbackNotice({
  projects,
}: Readonly<PendingFeedbackNoticeProps>) {
  const pendingCount = projects.reduce(
    (total, project) => total + project.pending.length,
    0
  );
  if (pendingCount === 0) return null;

  const nextDeadline = new Date(
    Math.min(...projects.map((project) => project.windowClosesAt.getTime()))
  );
  const deadlineLabel =
    projects.length > 1 ? 'O primeiro prazo termina' : 'O prazo termina';

  return (
    <section
      aria-labelledby="pending-feedback-notice-title"
      className="space-y-3 rounded-lg border border-primary/30 bg-primary/5 p-4"
    >
      <h2
        id="pending-feedback-notice-title"
        className="text-base leading-snug font-medium text-foreground"
      >
        {pendingCount === 1
          ? 'Você tem 1 colega para avaliar.'
          : `Você tem ${pendingCount} colegas para avaliar.`}{' '}
        {deadlineLabel} em {formatDate(nextDeadline)}.
      </h2>
      <p className="text-sm text-muted-foreground">{FEEDBACK_NOTICES.window}</p>
      <Button asChild>
        <Link href="/dashboard/feedbacks">Avaliar a equipe</Link>
      </Button>
    </section>
  );
}
