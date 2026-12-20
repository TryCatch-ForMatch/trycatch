import type { FeedbackAttrEnum } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getReleaseInfo, isReleased } from '@/lib/feedback-received.service';
import { FEEDBACK_ATTRIBUTES } from '@/lib/validations/feedback.schema';
import type { PortfolioCorroboration } from '@/types/portfolio.types';

type AttributeEntry = { people: Set<string>; projects: Set<string> };

/**
 * Agrega as avaliações recebidas por comportamento, com as pessoas e os
 * projetos distintos que o atestaram.
 *
 * - Só entram projetos em que as avaliações recebidas foram liberadas para a
 *   pessoa, pela mesma regra da aba Recebidos (seção 8);
 * - avaliações ocultadas pela administração não contam.
 */
async function aggregateReleased(
  userId: string
): Promise<Map<FeedbackAttrEnum, AttributeEntry>> {
  const byAttribute = new Map<FeedbackAttrEnum, AttributeEntry>();

  const received = await prisma.feedback.findMany({
    where: { toUserId: userId, hiddenByAdmin: false },
    select: {
      projectId: true,
      fromUserId: true,
      attributes: { select: { attribute: true } },
    },
  });
  if (received.length === 0) return byAttribute;

  const projectIds = [...new Set(received.map(({ projectId }) => projectId))];
  const releaseInfo = await getReleaseInfo(userId, projectIds);
  const released = new Set(
    projectIds.filter((projectId) => {
      const info = releaseInfo.get(projectId);
      return info !== undefined && isReleased(info);
    })
  );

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

  return byAttribute;
}

/**
 * Corroborações públicas da pessoa (seções 5.3 e 12.2 do documento de
 * feedback): por comportamento, quantas pessoas distintas e em quantos projetos
 * distintos o atestaram. Não há mínimo de pessoas: um comportamento aparece
 * a partir do primeiro atestado (decisão de 10/12/2026).
 *
 * - Mesmas regras de `aggregateReleased` (liberação e avaliações ocultadas);
 * - nunca sai quem avaliou, só as contagens;
 * - ordem: mais pessoas primeiro, depois mais projetos, depois a ordem fixa
 *   dos comportamentos.
 */
export async function getCorroborations(
  userId: string
): Promise<PortfolioCorroboration[]> {
  const byAttribute = await aggregateReleased(userId);

  return [...byAttribute.entries()]
    .map(([attribute, { people, projects }]) => ({
      attribute,
      people: people.size,
      projects: projects.size,
    }))
    .sort(
      (a, b) =>
        b.people - a.people ||
        b.projects - a.projects ||
        FEEDBACK_ATTRIBUTES.indexOf(a.attribute) -
          FEEDBACK_ATTRIBUTES.indexOf(b.attribute)
    );
}

export type RecognizedBehaviors = {
  /** Comportamentos diferentes reconhecidos ao menos uma vez. */
  count: number;
  /** Projetos distintos em que algum desses comportamentos foi reconhecido. */
  projects: number;
};

/**
 * Totais para o indicador "Comportamentos reconhecidos" do dashboard (#631):
 * quantos comportamentos diferentes e em quantos projetos, com as mesmas
 * regras das corroborações. Um projeto em que vários comportamentos foram
 * reconhecidos conta uma vez só.
 */
export async function getRecognizedBehaviors(
  userId: string
): Promise<RecognizedBehaviors> {
  const byAttribute = await aggregateReleased(userId);
  const projects = new Set<string>();
  for (const entry of byAttribute.values()) {
    for (const projectId of entry.projects) projects.add(projectId);
  }

  return { count: byAttribute.size, projects: projects.size };
}
