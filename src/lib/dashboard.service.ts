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
    };

    if (project.ownerId === userId) {
      result.createdProjects.push(summary);
    } else {
      result.joinedProjects.push(summary);
    }
  }

  return result;
}
