import { ProjectStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';

export interface StackHistoryItem {
  stackId: string;
  stackName: string;
  /** Projetos em que a pessoa assumiu essa stack. */
  projects: number;
}

export interface UserStackHistory {
  /** Por stack, do maior número de projetos para o menor. */
  stacks: StackHistoryItem[];
  /** Projetos distintos em que a pessoa assumiu ao menos uma stack. */
  totalProjects: number;
}

/**
 * "Onde você tem atuado" no dashboard do membro (#1153): em quantos projetos
 * a pessoa assumiu cada stack. Contam projetos em andamento e concluídos;
 * projeto que ainda busca equipe não conta, porque o trabalho não começou.
 *
 * Só dados da própria pessoa, sem comparação com outras (regra 5 de
 * `dashboard-membro.md`). Empate no número de projetos fica em ordem
 * alfabética, para a lista não mudar a cada carga.
 */
export async function getUserStackHistory(
  userId: string
): Promise<UserStackHistory> {
  const taken = await prisma.stackTaken.findMany({
    where: {
      userId,
      project: {
        status: { in: [ProjectStatus.EM_ANDAMENTO, ProjectStatus.CONCLUIDO] },
      },
    },
    select: {
      projectId: true,
      stackId: true,
      stack: { select: { name: true } },
    },
  });

  const byStack = new Map<string, { name: string; projects: Set<string> }>();
  const allProjects = new Set<string>();

  for (const { projectId, stackId, stack } of taken) {
    const entry = byStack.get(stackId) ?? {
      name: stack.name,
      projects: new Set<string>(),
    };
    entry.projects.add(projectId);
    byStack.set(stackId, entry);
    allProjects.add(projectId);
  }

  const stacks = [...byStack.entries()]
    .map(([stackId, { name, projects }]) => ({
      stackId,
      stackName: name,
      projects: projects.size,
    }))
    .sort(
      (a, b) =>
        b.projects - a.projects ||
        a.stackName.localeCompare(b.stackName, 'pt-BR')
    );

  return { stacks, totalProjects: allProjects.size };
}
