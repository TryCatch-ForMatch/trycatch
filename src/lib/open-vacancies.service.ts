import { Prisma, ProjectStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';

export interface OpenVacancy {
  /** Vaga (`ProjectStack`) a enviar em `POST /api/stack-taken`. */
  projectStackId: string;
  stackId: string;
  stackName: string;
  projectId: string;
  projectName: string;
  projectDescription: string;
  /** Prazo do projeto, em ISO. */
  deadline: string;
}

export interface OpenVacancies {
  /** Até `limit` vagas, das dos projetos mais recentes para as dos mais antigos. */
  items: OpenVacancy[];
  /** Total de vagas abertas para a pessoa, para o rótulo da aba. */
  total: number;
}

/**
 * Vagas abertas sugeridas no dashboard do membro (#1152): stacks ainda sem
 * ninguém em projetos que não foram concluídos, de que a pessoa não é dona e
 * nos quais ela ainda não assumiu stack.
 *
 * Projetos em andamento também entram: a produção começa com pelo menos uma
 * stack assumida (#1016) e as outras vagas continuam abertas, como em
 * `POST /api/stack-taken`, que só recusa projeto concluído.
 */
export async function getOpenVacancies(
  userId: string,
  limit = 3
): Promise<OpenVacancies> {
  const where: Prisma.ProjectStackWhereInput = {
    StackTaken: { none: {} },
    project: {
      status: { not: ProjectStatus.CONCLUIDO },
      ownerId: { not: userId },
      stacksTaken: { none: { userId } },
    },
  };

  const [vacancies, total] = await Promise.all([
    prisma.projectStack.findMany({
      where,
      orderBy: [{ project: { createdAt: 'desc' } }, { createdAt: 'asc' }],
      take: limit,
      select: {
        id: true,
        stackId: true,
        stack: { select: { name: true } },
        project: {
          select: { id: true, name: true, description: true, deadline: true },
        },
      },
    }),
    prisma.projectStack.count({ where }),
  ]);

  return {
    items: vacancies.map((vacancy) => ({
      projectStackId: vacancy.id,
      stackId: vacancy.stackId,
      stackName: vacancy.stack.name,
      projectId: vacancy.project.id,
      projectName: vacancy.project.name,
      projectDescription: vacancy.project.description,
      deadline: vacancy.project.deadline.toISOString(),
    })),
    total,
  };
}
