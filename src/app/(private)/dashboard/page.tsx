import { ShieldCheck } from 'lucide-react';
import { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { FeedbackSummaryCard } from '@/components/Dashboard/Feedback/FeedbackSummaryCard';
import { PendingFeedbackNotice } from '@/components/Dashboard/Feedback/PendingFeedbackNotice';
import {
  DashboardIndicators,
  MemberDashboardGrid,
  MyProjectsCard,
  PortfolioCard,
} from '@/components/Dashboard/MemberDashboard';
import { checkAuth } from '@/lib/check-auth';
import { getDashboardSummary, getUserProjects } from '@/lib/dashboard.service';
import { getPendingFeedback } from '@/lib/feedback-pending.service';
import { getFeedbackSummary } from '@/lib/feedback-summary.service';
import { logger } from '@/lib/logger';
import { getOpenVacancies } from '@/lib/open-vacancies.service';
import { getPortfolioOverview } from '@/lib/portfolio-checklist.service';
import { ROLES } from '@/lib/roles';

export const metadata: Metadata = {
  title: 'Dashboard - TryCatch',
  description: 'Bem vindo ao tryCatch',
};

export default async function Page() {
  const { authorized, session } = await checkAuth();

  if (!authorized || !session) {
    redirect('/login');
  }

  const [
    projects,
    pendingFeedback,
    feedbackSummary,
    dashboardSummary,
    openVacancies,
    portfolioOverview,
  ] = await Promise.all([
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
    // Os indicadores também: sem eles, o dashboard abre normalmente.
    getDashboardSummary(session.user.id).catch((error: unknown) => {
      logger.error('Erro ao buscar os indicadores', 'DashboardPage', {
        error: error instanceof Error ? error.message : String(error),
      });
      return null;
    }),
    // As vagas também: sem elas, o card de projetos abre sem a aba.
    getOpenVacancies(session.user.id).catch((error: unknown) => {
      logger.error('Erro ao buscar as vagas abertas', 'DashboardPage', {
        error: error instanceof Error ? error.message : String(error),
      });
      return null;
    }),
    // O card do portfólio também: sem ele, a lateral fica só com o feedback.
    getPortfolioOverview(session.user.id).catch((error: unknown) => {
      logger.error('Erro ao buscar o portfólio', 'DashboardPage', {
        error: error instanceof Error ? error.message : String(error),
      });
      return null;
    }),
  ]);
  const firstName = session.user.name?.split(' ')[0];
  const isAdmin = session.user.role === ROLES.ADMIN;

  return (
    <div className="space-y-6 pt-6">
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <h1 className="text-2xl leading-tight font-medium text-foreground">
            {firstName ? `Olá, ${firstName}` : 'Olá'}
          </h1>
          <p className="text-sm text-muted-foreground">
            Acompanhe seus projetos em equipe, seu portfólio e o que precisa da
            sua atenção hoje.
          </p>
        </div>
        {isAdmin && (
          <Link
            href="/dashboard/admin"
            className="inline-flex items-center gap-1.5 rounded-md text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <ShieldCheck className="size-4" aria-hidden="true" />
            Painel administrativo
          </Link>
        )}
      </header>
      <PendingFeedbackNotice projects={pendingFeedback} />
      {dashboardSummary && <DashboardIndicators summary={dashboardSummary} />}
      <MemberDashboardGrid
        main={<MyProjectsCard projects={projects} vacancies={openVacancies} />}
        aside={
          portfolioOverview || feedbackSummary ? (
            <>
              {portfolioOverview && (
                <PortfolioCard overview={portfolioOverview} />
              )}
              {feedbackSummary && (
                <FeedbackSummaryCard summary={feedbackSummary} />
              )}
            </>
          ) : null
        }
      />
    </div>
  );
}
