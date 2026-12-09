import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { FeedbackSummaryCard } from '@/components/Dashboard/Feedback/FeedbackSummaryCard';
import { PendingFeedbackNotice } from '@/components/Dashboard/Feedback/PendingFeedbackNotice';
import { UserProjects } from '@/components/Dashboard/UserProjects';
import { checkAuth } from '@/lib/check-auth';
import { getUserProjects } from '@/lib/dashboard.service';
import { getPendingFeedback } from '@/lib/feedback-pending.service';
import { getFeedbackSummary } from '@/lib/feedback-summary.service';
import { logger } from '@/lib/logger';

export const metadata: Metadata = {
  title: 'Dashboard - TryCatch',
  description: 'Bem vindo ao tryCatch',
};

export default async function Page() {
  const { authorized, session } = await checkAuth();

  if (!authorized || !session) {
    redirect('/login');
  }

  if (session.user.role === 'ADMIN') {
    redirect('/dashboard/admin-page');
  }

  const [projects, pendingFeedback, feedbackSummary] = await Promise.all([
    getUserProjects(session.user.id),
    // O aviso é complementar: se a busca falhar, o dashboard abre sem ele.
    getPendingFeedback(session.user.id).catch((error: unknown) => {
      logger.error('Erro ao buscar avaliações pendentes', 'DashboardPage', {
        error: error instanceof Error ? error.message : String(error),
      });
      return [];
    }),
    // O cartão também: sem ele, o dashboard abre normalmente.
    getFeedbackSummary(session.user.id).catch((error: unknown) => {
      logger.error('Erro ao buscar o resumo de feedback', 'DashboardPage', {
        error: error instanceof Error ? error.message : String(error),
      });
      return null;
    }),
  ]);
  const firstName = session.user.name?.split(' ')[0];

  return (
    <div className="space-y-6 pt-6">
      <h1 className="text-2xl font-medium text-foreground">
        {firstName ? `Olá, ${firstName}` : 'Olá'}
      </h1>
      <PendingFeedbackNotice projects={pendingFeedback} />
      <FeedbackSummaryCard summary={feedbackSummary} />
      <UserProjects projects={projects} />
    </div>
  );
}
