import { ProjectStatus } from '@prisma/client';
import {
  getRecognizedBehaviors,
  type RecognizedBehaviors,
} from '@/lib/feedback-corroborations.service';
import { prisma } from '@/lib/prisma';
import type { ProjectSummaryType } from '@/types/interface/team-project';

export interface UserProjects {
  createdProjects: ProjectSummaryType[];
  joinedProjects: ProjectSummaryType[];
}

export async function getUserProjects(userId: string): Promise<UserProjects> {
  const projects = await prisma.project.findMany({
    where: {
      OR: [{ ownerId: userId }, { stacksTaken: { some: { userId } } }],
    },
    select: {
      id: true,
      name: true,
      description: true,
      deadline: true,
      status: true,
      ownerId: true,
      github: true,
      siteUrl: true,
      completedAt: true,
      // Só as stacks da própria pessoa, para o papel dela no projeto (#1151).
      stacksTaken: {
        where: { userId },
        select: { stack: { select: { name: true } } },
      },
      skills: {
        select: { skill: { select: { id: true, name: true, iconUrl: true } } },
      },
      _count: { select: { stacks: true, stacksTaken: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  const result: UserProjects = { createdProjects: [], joinedProjects: [] };

  for (const project of projects) {
    const summary: ProjectSummaryType = {
      id: project.id,
      name: project.name,
      description: project.description,
      deadline: project.deadline.toISOString(),
      status: project.status,
      skills: project.skills.map(({ skill }) => skill),
      stacksFilled: project._count.stacksTaken,
      stacksTotal: project._count.stacks,
      github: project.github,
      siteUrl: project.siteUrl,
      completedAt: project.completedAt?.toISOString() ?? null,
      // A mesma stack pode ter duas vagas no projeto (#1102): o nome sai uma vez.
      myStacks: [
        ...new Set(project.stacksTaken.map(({ stack }) => stack.name)),
      ],
    };

    if (project.ownerId === userId) {
      result.createdProjects.push(summary);
    } else {
      result.joinedProjects.push(summary);
    }
  }

  return result;
}

export interface DashboardSummary {
  /** Projetos `EM_ANDAMENTO` em que a pessoa é dona ou assumiu stack. */
  projectsInProgress: number;
  /** Projetos `CONCLUIDO`, mesma regra. */
  projectsCompleted: number;
  /** Comportamentos reconhecidos em avaliações liberadas. */
  behaviors: RecognizedBehaviors;
  /** Se o portfólio está público. */
  portfolioPublic: boolean;
}

/**
 * Números da linha de indicadores do dashboard do membro (#631). Toda contagem
 * é feita aqui, no backend (regra 6 de `dashboard-membro.md`), e só com dados
 * da própria pessoa.
 */
export async function getDashboardSummary(
  userId: string
): Promise<DashboardSummary> {
  const [projects, behaviors, user] = await Promise.all([
    prisma.project.findMany({
      where: {
        OR: [{ ownerId: userId }, { stacksTaken: { some: { userId } } }],
      },
      select: { status: true },
    }),
    getRecognizedBehaviors(userId),
    prisma.user.findUnique({
      where: { id: userId },
      select: { portfolioPublic: true },
    }),
  ]);

  return {
    projectsInProgress: projects.filter(
      ({ status }) => status === ProjectStatus.EM_ANDAMENTO
    ).length,
    projectsCompleted: projects.filter(
      ({ status }) => status === ProjectStatus.CONCLUIDO
    ).length,
    behaviors,
    portfolioPublic: user?.portfolioPublic ?? false,
  };
}
