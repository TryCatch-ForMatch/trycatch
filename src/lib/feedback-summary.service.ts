import { ProjectStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getReceivedFeedback } from '@/lib/feedback-received.service';

/**
 * Resumo do cartão "Seu feedback" no dashboard do membro (seção 4.3 de
 * `dashboard-membro.md`). Só contagens: nunca texto, comportamentos ou quem
 * avaliou.
 */
export type FeedbackSummary = {
  /** Avaliações recebidas, sem as ocultadas pela administração. */
  receivedCount: number;
  /** Projetos em que a pessoa recebeu ao menos uma avaliação. */
  receivedProjects: number;
  /** Avaliações que a pessoa enviou, sem as ocultadas pela administração. */
  givenCount: number;
  /** Projetos em que a pessoa enviou ao menos uma avaliação. */
  givenProjects: number;
  /** Há avaliações recebidas esperando a pessoa avaliar a equipe. */
  hasWaiting: boolean;
  /** Projetos em que o prazo terminou sem a liberação. */
  closedProjects: number;
  /** A seção Feedback está ligada no portfólio. */
  showFeedback: boolean;
  portfolioPublic: boolean;
};

/**
 * Monta o resumo de feedback da pessoa. Devolve `null` para quem nunca
 * participou de projeto concluído: para essa pessoa o cartão não aparece.
 *
 * A liberação segue a mesma regra da aba Recebidos (`getReceivedFeedback`).
 */
export async function getFeedbackSummary(
  userId: string,
  { now = new Date() }: { now?: Date } = {}
): Promise<FeedbackSummary | null> {
  const completedStacks = await prisma.stackTaken.count({
    where: { userId, project: { status: ProjectStatus.CONCLUIDO } },
  });
  if (completedStacks === 0) return null;

  const [received, given, user] = await Promise.all([
    getReceivedFeedback(userId, { now }),
    prisma.feedback.findMany({
      where: { fromUserId: userId, hiddenByAdmin: false },
      select: { projectId: true },
    }),
    prisma.user.findUnique({
      where: { id: userId },
      select: { showFeedback: true, portfolioPublic: true },
    }),
  ]);

  return {
    receivedCount: received.reduce(
      (total, project) => total + project.receivedCount,
      0
    ),
    receivedProjects: received.length,
    givenCount: given.length,
    givenProjects: new Set(given.map(({ projectId }) => projectId)).size,
    hasWaiting: received.some((project) => project.status === 'WAITING'),
    closedProjects: received.filter((project) => project.status === 'CLOSED')
      .length,
    showFeedback: user?.showFeedback ?? false,
    portfolioPublic: user?.portfolioPublic ?? false,
  };
}
