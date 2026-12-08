import { ProjectStatus, type FeedbackAttrEnum } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import {
  getRemainingToRelease,
  getRequiredToRelease,
} from '@/lib/feedback-release';
import {
  getFeedbackWindowEnd,
  isFeedbackWindowOpen,
} from '@/lib/feedback-window';

/**
 * Situação das avaliações recebidas num projeto (seção 8 do documento de
 * feedback):
 * - `RELEASED`: a pessoa cumpriu o mínimo ou a administração liberou;
 * - `WAITING`: ainda não liberadas, com a janela de 14 dias aberta;
 * - `CLOSED`: não liberadas e a janela fechou. Só por pedido a
 *   contato@trycatch.app.br.
 */
export type ReceivedStatus = 'RELEASED' | 'WAITING' | 'CLOSED';

export type ReleaseInfo = {
  /** Colegas no projeto, sem contar a própria pessoa. */
  teammatesCount: number;
  /** Pessoas que ela já avaliou no projeto, mesmo as que saíram da equipe. */
  givenCount: number;
  /** Existe `FeedbackRelease` para a pessoa no projeto. */
  releasedByRequest: boolean;
};

export type ReceivedFeedbackItem = {
  id: string;
  attributes: FeedbackAttrEnum[];
  comment: string | null;
  publicationAllowed: boolean;
  publishedByReceiver: boolean;
};

export type ReceivedProject = {
  projectId: string;
  projectName: string;
  /** `null` em projetos concluídos antes da #911, que não têm `completedAt`. */
  windowClosesAt: Date | null;
  status: ReceivedStatus;
  releasedByRequest: boolean;
  receivedCount: number;
  teammatesCount: number;
  givenCount: number;
  requiredToRelease: number;
  remainingToRelease: number;
  /** Vazio enquanto o projeto não estiver liberado: nunca sai conteúdo antes. */
  feedbacks: ReceivedFeedbackItem[];
};

/** Regra de liberação: o mínimo de avaliações enviadas ou o pedido aceito. */
export function isReleased({
  teammatesCount,
  givenCount,
  releasedByRequest,
}: ReleaseInfo): boolean {
  return (
    releasedByRequest || getRemainingToRelease(teammatesCount, givenCount) === 0
  );
}

export function getReceivedStatus(
  info: ReleaseInfo,
  completedAt: Date | null,
  now: Date = new Date()
): ReceivedStatus {
  if (isReleased(info)) return 'RELEASED';
  return isFeedbackWindowOpen(completedAt, now) ? 'WAITING' : 'CLOSED';
}

/**
 * Dados de liberação da pessoa em cada projeto pedido. Projetos em que ela não
 * participa ficam de fora do mapa.
 */
export async function getReleaseInfo(
  userId: string,
  projectIds: string[]
): Promise<Map<string, ReleaseInfo>> {
  const result = new Map<string, ReleaseInfo>();
  if (projectIds.length === 0) return result;

  const [stacks, given, releases] = await Promise.all([
    prisma.stackTaken.findMany({
      where: { projectId: { in: projectIds } },
      select: { projectId: true, userId: true },
    }),
    prisma.feedback.findMany({
      where: { projectId: { in: projectIds }, fromUserId: userId },
      select: { projectId: true, toUserId: true },
    }),
    prisma.feedbackRelease.findMany({
      where: { projectId: { in: projectIds }, userId },
      select: { projectId: true },
    }),
  ]);

  const released = new Set(releases.map(({ projectId }) => projectId));

  for (const projectId of projectIds) {
    const members = new Set(
      stacks
        .filter((stack) => stack.projectId === projectId)
        .map((stack) => stack.userId)
    );
    if (!members.has(userId)) continue;
    members.delete(userId);

    // Conta todas as avaliações que a pessoa deu no projeto, inclusive para
    // quem saiu da equipe depois. Assim, quem cumpriu o mínimo não perde a
    // liberação porque outra pessoa saiu: ela não fica escondida na aba
    // Recebidos enquanto um texto já publicado continua no portfólio.
    const evaluated = new Set(
      given
        .filter((feedback) => feedback.projectId === projectId)
        .map(({ toUserId }) => toUserId)
    );

    result.set(projectId, {
      teammatesCount: members.size,
      givenCount: evaluated.size,
      releasedByRequest: released.has(projectId),
    });
  }

  return result;
}

// A ordem não segue a data de envio, que ajudaria a adivinhar quem escreveu
// (seção 7): primeiro as avaliações com texto, depois as demais.
function compareFeedback(a: ReceivedFeedbackItem, b: ReceivedFeedbackItem) {
  if (!!a.comment !== !!b.comment) return a.comment ? -1 : 1;
  return (a.comment ?? '').localeCompare(b.comment ?? '', 'pt-BR');
}

/**
 * Avaliações recebidas pela pessoa, por projeto concluído (seções 8 e 10.2 do
 * documento de feedback). Antes da liberação, só a contagem e o que falta.
 * Nunca traz a autoria, e avaliações ocultadas pela administração não entram
 * nem na contagem.
 */
export async function getReceivedFeedback(
  userId: string,
  { now = new Date() }: { now?: Date } = {}
): Promise<ReceivedProject[]> {
  const myStacks = await prisma.stackTaken.findMany({
    where: { userId, project: { status: ProjectStatus.CONCLUIDO } },
    select: {
      project: { select: { id: true, name: true, completedAt: true } },
    },
  });

  // A pessoa pode ter mais de uma stack no mesmo projeto.
  const projects = new Map(
    myStacks.map(({ project }) => [project.id, project])
  );
  if (projects.size === 0) return [];

  const projectIds = [...projects.keys()];

  const [received, releaseInfo] = await Promise.all([
    prisma.feedback.findMany({
      where: {
        projectId: { in: projectIds },
        toUserId: userId,
        hiddenByAdmin: false,
      },
      select: {
        id: true,
        projectId: true,
        attributes: { select: { attribute: true } },
        comment: true,
        publicationAllowed: true,
        publishedByReceiver: true,
      },
    }),
    getReleaseInfo(userId, projectIds),
  ]);

  const result: ReceivedProject[] = [];

  for (const project of projects.values()) {
    const info = releaseInfo.get(project.id);
    const items = received.filter(
      (feedback) => feedback.projectId === project.id
    );
    if (!info || items.length === 0) continue;

    const status = getReceivedStatus(info, project.completedAt, now);

    result.push({
      projectId: project.id,
      projectName: project.name,
      windowClosesAt: project.completedAt
        ? getFeedbackWindowEnd(project.completedAt)
        : null,
      status,
      releasedByRequest: info.releasedByRequest,
      receivedCount: items.length,
      teammatesCount: info.teammatesCount,
      givenCount: info.givenCount,
      requiredToRelease: getRequiredToRelease(info.teammatesCount),
      remainingToRelease: getRemainingToRelease(
        info.teammatesCount,
        info.givenCount
      ),
      feedbacks:
        status === 'RELEASED'
          ? items
              .map((feedback) => ({
                id: feedback.id,
                attributes: feedback.attributes.map(
                  ({ attribute }) => attribute
                ),
                comment: feedback.comment,
                publicationAllowed: feedback.publicationAllowed,
                publishedByReceiver: feedback.publishedByReceiver,
              }))
              .sort(compareFeedback)
          : [],
    });
  }

  // Os projetos concluídos mais recentemente primeiro; sem data, por último.
  return result.sort(
    (a, b) =>
      (b.windowClosesAt?.getTime() ?? 0) - (a.windowClosesAt?.getTime() ?? 0)
  );
}
