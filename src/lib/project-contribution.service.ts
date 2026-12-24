// Contribuição da pessoa em cada projeto concluído (#1189): o texto sobre o
// que ela fez e as skills do projeto em que trabalhou, marcadas por ela.

import { prisma } from '@/lib/prisma';
import { ProjectStatus } from '@prisma/client';
import type { ContributionInput } from '@/lib/validations/contribution.schema';

export type ContributionErrorCode =
  'PROJECT_NOT_FOUND' | 'NOT_MEMBER' | 'NOT_COMPLETED' | 'INVALID_SKILL';

/** Erro de regra da contribuição; a rota traduz o código em status HTTP. */
export class ContributionError extends Error {
  constructor(public readonly code: ContributionErrorCode) {
    super(code);
    this.name = 'ContributionError';
  }
}

export type SavedContribution = {
  projectId: string;
  text: string | null;
  skillIds: string[];
  updatedAt: string;
};

export type MyProjectContribution = {
  projectId: string;
  projectName: string;
  /** Skills do projeto, que a pessoa pode marcar. */
  availableSkills: Array<{ id: string; name: string }>;
  text: string | null;
  skillIds: string[];
  /** `null` enquanto a pessoa não escreveu nem marcou nada. */
  updatedAt: string | null;
};

/**
 * Confere se a pessoa pode mexer na contribuição do projeto: o projeto
 * existe e ela assumiu stack nele. Devolve o status e as skills do projeto.
 */
async function loadProjectForMember(userId: string, projectId: string) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: {
      status: true,
      stacksTaken: { where: { userId }, select: { id: true }, take: 1 },
      skills: { select: { skillId: true } },
    },
  });

  if (!project) throw new ContributionError('PROJECT_NOT_FOUND');
  if (project.stacksTaken.length === 0) {
    throw new ContributionError('NOT_MEMBER');
  }
  return project;
}

/**
 * Cria ou substitui a contribuição. Só com o projeto concluído, e só com
 * skills do projeto. Sem texto e sem skills, a contribuição é apagada e a
 * função devolve `null`.
 */
export async function saveContribution(
  userId: string,
  projectId: string,
  input: ContributionInput
): Promise<SavedContribution | null> {
  const project = await loadProjectForMember(userId, projectId);

  if (project.status !== ProjectStatus.CONCLUIDO) {
    throw new ContributionError('NOT_COMPLETED');
  }

  const projectSkillIds = new Set(project.skills.map((s) => s.skillId));
  if (input.skillIds.some((id) => !projectSkillIds.has(id))) {
    throw new ContributionError('INVALID_SKILL');
  }

  if (input.text === null && input.skillIds.length === 0) {
    await prisma.projectContribution.deleteMany({
      where: { userId, projectId },
    });
    return null;
  }

  // Tudo ou nada: o texto e a troca das skills entram juntos.
  const saved = await prisma.$transaction(async (tx) => {
    const contribution = await tx.projectContribution.upsert({
      where: { userId_projectId: { userId, projectId } },
      create: { userId, projectId, text: input.text },
      update: { text: input.text },
      select: { id: true, updatedAt: true },
    });

    await tx.projectContributionSkill.deleteMany({
      where: { contributionId: contribution.id },
    });
    if (input.skillIds.length > 0) {
      await tx.projectContributionSkill.createMany({
        data: input.skillIds.map((skillId) => ({
          contributionId: contribution.id,
          skillId,
        })),
      });
    }

    return contribution;
  });

  return {
    projectId,
    text: input.text,
    skillIds: input.skillIds,
    updatedAt: saved.updatedAt.toISOString(),
  };
}

/**
 * Apaga a contribuição (texto e skills). Apagar o que não existe não é erro.
 * Não exige ser membro: a pessoa sempre pode apagar o que é dela, mesmo se a
 * stack foi removida depois de ela escrever.
 */
export async function deleteContribution(
  userId: string,
  projectId: string
): Promise<void> {
  await prisma.projectContribution.deleteMany({
    where: { userId, projectId },
  });
}

/**
 * Projetos concluídos em que a pessoa assumiu stack, cada um com as skills
 * que ela pode marcar e o que já escreveu e marcou. Usado por Meu portfólio.
 */
export async function listMyContributions(
  userId: string
): Promise<MyProjectContribution[]> {
  const projects = await prisma.project.findMany({
    where: {
      status: ProjectStatus.CONCLUIDO,
      stacksTaken: { some: { userId } },
    },
    orderBy: [{ completedAt: 'desc' }, { name: 'asc' }],
    select: {
      id: true,
      name: true,
      skills: { select: { skill: { select: { id: true, name: true } } } },
      contributions: {
        where: { userId },
        select: {
          text: true,
          updatedAt: true,
          skills: { select: { skillId: true } },
        },
      },
    },
  });

  return projects.map((project) => {
    const contribution = project.contributions[0];
    // Marcação de skill que saiu do projeto fica guardada, mas não volta para
    // a tela: se voltasse, o próximo salvamento seria recusado (INVALID_SKILL).
    const projectSkillIds = new Set(project.skills.map((ps) => ps.skill.id));
    return {
      projectId: project.id,
      projectName: project.name,
      availableSkills: project.skills
        .map((ps) => ps.skill)
        .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
      text: contribution?.text ?? null,
      skillIds:
        contribution?.skills
          .map((s) => s.skillId)
          .filter((id) => projectSkillIds.has(id)) ?? [],
      updatedAt: contribution?.updatedAt.toISOString() ?? null,
    };
  });
}
