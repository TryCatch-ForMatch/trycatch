import type { FeedbackAttrEnum } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getReleaseInfo, isReleased } from '@/lib/feedback-received.service';
import { FEEDBACK_ATTRIBUTES } from '@/lib/validations/feedback.schema';
import type { PortfolioCorroboration } from '@/types/portfolio.types';

/**
 * Um comportamento só aparece no portfólio com atestados de pelo menos 3
 * pessoas distintas: uma avaliação isolada não vira rótulo permanente (seção
 * 5.3 do documento de feedback). O corte é sempre feito aqui, no backend.
 */
export const MIN_CORROBORATION_PEOPLE = 3;

/**
 * Corroborações públicas da pessoa (seções 5.3 e 12.2 do documento de
 * feedback): por comportamento, quantas pessoas distintas e em quantos projetos
 * distintos o atestaram.
 *
 * - Só entram projetos em que as avaliações recebidas foram liberadas para a
 *   pessoa, pela mesma regra da aba Recebidos (seção 8);
 * - avaliações ocultadas pela administração não contam;
 * - nunca sai quem avaliou, só as contagens;
 * - ordem: mais pessoas primeiro, depois mais projetos, depois a ordem fixa
 *   dos comportamentos.
 */
export async function getCorroborations(
  userId: string
): Promise<PortfolioCorroboration[]> {
  const received = await prisma.feedback.findMany({
    where: { toUserId: userId, hiddenByAdmin: false },
    select: {
      projectId: true,
      fromUserId: true,
      attributes: { select: { attribute: true } },
    },
  });
  if (received.length === 0) return [];

  const projectIds = [...new Set(received.map(({ projectId }) => projectId))];
  const releaseInfo = await getReleaseInfo(userId, projectIds);
  const released = new Set(
    projectIds.filter((projectId) => {
      const info = releaseInfo.get(projectId);
      return info !== undefined && isReleased(info);
    })
  );

  const byAttribute = new Map<
    FeedbackAttrEnum,
    { people: Set<string>; projects: Set<string> }
  >();

  for (const feedback of received) {
    if (!released.has(feedback.projectId)) continue;
    for (const { attribute } of feedback.attributes) {
      const entry = byAttribute.get(attribute) ?? {
        people: new Set<string>(),
        projects: new Set<string>(),
      };
      entry.people.add(feedback.fromUserId);
      entry.projects.add(feedback.projectId);
      byAttribute.set(attribute, entry);
    }
  }

  return [...byAttribute.entries()]
    .map(([attribute, { people, projects }]) => ({
      attribute,
      people: people.size,
      projects: projects.size,
    }))
    .filter(({ people }) => people >= MIN_CORROBORATION_PEOPLE)
    .sort(
      (a, b) =>
        b.people - a.people ||
        b.projects - a.projects ||
        FEEDBACK_ATTRIBUTES.indexOf(a.attribute) -
          FEEDBACK_ATTRIBUTES.indexOf(b.attribute)
    );
}
