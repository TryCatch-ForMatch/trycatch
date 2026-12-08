import { ProjectStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import {
  FEEDBACK_WINDOW_DAYS,
  getFeedbackWindowEnd,
  isFeedbackWindowOpen,
} from '@/lib/feedback-window';
import {
  getRemainingToRelease,
  getRequiredToRelease,
} from '@/lib/feedback-release';

const DAY_IN_MS = 24 * 60 * 60 * 1000;

export type PendingTeammate = {
  id: string;
  name: string;
  avatar: string | null;
  /** Stacks que o colega assumiu no projeto. A avaliação é por pessoa. */
  stacks: string[];
};

export type PendingProject = {
  projectId: string;
  projectName: string;
  windowClosesAt: Date;
  /** Colegas no projeto, sem contar a própria pessoa. */
  teammatesCount: number;
  givenCount: number;
  requiredToRelease: number;
  remainingToRelease: number;
  pending: PendingTeammate[];
};

/**
 * Colegas que a pessoa ainda não avaliou, por projeto concluído com a janela
 * de 14 dias aberta (seções 8 e 10.1 do documento de feedback).
 *
 * Mostra só o que a própria pessoa deve: nunca se outra pessoa já avaliou
 * alguém (seção 10.1, "Pendências são de quem vê"). Projetos em que ela já
 * avaliou todos os colegas não aparecem.
 */
export async function getPendingFeedback(
  userId: string,
  { projectId, now = new Date() }: { projectId?: string; now?: Date } = {}
): Promise<PendingProject[]> {
  const windowStart = new Date(
    now.getTime() - FEEDBACK_WINDOW_DAYS * DAY_IN_MS
  );

  const myStacks = await prisma.stackTaken.findMany({
    where: {
      userId,
      ...(projectId && { projectId }),
      project: {
        status: ProjectStatus.CONCLUIDO,
        completedAt: { gte: windowStart, lte: now },
      },
    },
    select: {
      project: { select: { id: true, name: true, completedAt: true } },
    },
  });

  // A pessoa pode ter mais de uma stack no mesmo projeto.
  const projects = new Map(
    myStacks
      .map(({ project }) => project)
      .filter((project) => isFeedbackWindowOpen(project.completedAt, now))
      .map((project) => [project.id, project])
  );
  if (projects.size === 0) return [];

  const projectIds = [...projects.keys()];

  const [teammateStacks, given] = await Promise.all([
    prisma.stackTaken.findMany({
      where: { projectId: { in: projectIds }, userId: { not: userId } },
      select: {
        projectId: true,
        stack: { select: { name: true } },
        user: { select: { id: true, name: true, avatar: true } },
      },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.feedback.findMany({
      where: { projectId: { in: projectIds }, fromUserId: userId },
      select: { projectId: true, toUserId: true },
    }),
  ]);

  const result: PendingProject[] = [];

  for (const project of projects.values()) {
    const teammates = new Map<string, PendingTeammate>();
    for (const { projectId: id, stack, user } of teammateStacks) {
      if (id !== project.id) continue;
      const teammate = teammates.get(user.id);
      if (teammate) {
        teammate.stacks.push(stack.name);
      } else {
        teammates.set(user.id, { ...user, stacks: [stack.name] });
      }
    }

    const evaluated = new Set(
      given
        .filter(
          (feedback) =>
            feedback.projectId === project.id &&
            teammates.has(feedback.toUserId)
        )
        .map(({ toUserId }) => toUserId)
    );

    const pending = [...teammates.values()].filter(
      ({ id }) => !evaluated.has(id)
    );
    if (pending.length === 0) continue;

    // Para a liberação conta toda avaliação dada no projeto, inclusive para
    // quem saiu da equipe, como em `getReleaseInfo` (feedback-received.service).
    const givenCount = new Set(
      given
        .filter((feedback) => feedback.projectId === project.id)
        .map(({ toUserId }) => toUserId)
    ).size;

    result.push({
      projectId: project.id,
      projectName: project.name,
      // `completedAt` existe: projetos sem a data não passam no filtro acima.
      windowClosesAt: getFeedbackWindowEnd(project.completedAt as Date),
      teammatesCount: teammates.size,
      givenCount,
      requiredToRelease: getRequiredToRelease(teammates.size),
      remainingToRelease: getRemainingToRelease(teammates.size, givenCount),
      pending,
    });
  }

  // O prazo mais curto primeiro.
  return result.sort(
    (a, b) => a.windowClosesAt.getTime() - b.windowClosesAt.getTime()
  );
}
