import { prisma } from '@/lib/prisma';
import { ProjectStatus } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';
import { checkAuth } from '@/lib/check-auth';
import { z } from 'zod';
import { MESSAGES, buildResponse } from '@/constants/messages';
import { checkProjectStatus } from '@/lib/check-project-status';
import { getUserProjects } from '@/lib/dashboard.service';
import { ROLE_GROUPS, ROLES } from '@/lib/roles';
import { logger } from '@/lib/logger';

const idSchema = z.string().min(25, 'ID inválido').max(36, 'ID inválido');

const updateStatusSchema = z.object({
  id: idSchema,
  status: z.enum(ProjectStatus),
});

// Mudanças manuais de status (gestão de projetos, seção 6.2). O owner ou o
// ADMIN iniciam a produção com a equipe incompleta, desde que alguém já tenha
// assumido uma stack. Para concluir, não pode sobrar stack vaga: as que
// ninguém assumiu saem do projeto na edição.
const MANUAL_TRANSITIONS = {
  [ProjectStatus.EM_ANDAMENTO]: {
    from: ProjectStatus.BUSCANDO,
    wrongStatus: 'Só um projeto em BUSCANDO pode iniciar a produção.',
    hasEnoughStacks: (_total: number, taken: number) => taken > 0,
    missingStacks:
      'Pelo menos uma stack precisa estar assumida para iniciar a produção.',
  },
  [ProjectStatus.CONCLUIDO]: {
    from: ProjectStatus.EM_ANDAMENTO,
    wrongStatus: 'Projeto só pode ser concluído em status EM_ANDAMENTO.',
    hasEnoughStacks: (total: number, taken: number) =>
      total > 0 && taken >= total,
    missingStacks: 'Todas as stacks devem estar assumidas para concluir.',
  },
};

export async function GET() {
  const { authorized, response, session } = await checkAuth({
    allowedRoles: ROLE_GROUPS.ALL,
  });
  if (!authorized || !session) return response;

  try {
    const result = await getUserProjects(session.user.id);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    logger.error(
      'Erro ao buscar projetos do usuário',
      'GET /api/team-project/user',
      {
        error: error instanceof Error ? error.message : String(error),
      }
    );

    return buildResponse({
      success: false,
      message: MESSAGES.PROJECT.INTERNAL_ERROR,
      status: 500,
      errors: [error instanceof Error ? error.message : String(error)],
    });
  }
}

export async function PATCH(request: NextRequest) {
  // PATCH -> alterar somente o status do projeto: iniciar a produção
  // (EM_ANDAMENTO) ou concluir (CONCLUIDO).
  const { authorized, response, session } = await checkAuth({
    allowedRoles: ROLE_GROUPS.ALL,
  });
  if (!authorized || !session) return response;

  const body = await request.json().catch(() => null);
  const parsed = updateStatusSchema.safeParse(body);

  if (!parsed.success) {
    return buildResponse({
      success: false,
      message: MESSAGES.GENERAL.INVALID_DATA,
      status: 400,
      errors: parsed.success ? null : parsed.error.issues.map((e) => e.message),
    });
  }

  const { id: projectId, status } = parsed.data;

  try {
    const existing = await prisma.project.findUnique({
      where: { id: projectId },
    });
    if (!existing) {
      return buildResponse({
        success: false,
        message: MESSAGES.PROJECT.NOT_FOUND,
        status: 404,
      });
    }

    // O owner ou o ADMIN mudam o status, com as mesmas regras (#945): se o
    // owner some, o admin leva a equipe até a janela de 14 dias do feedback.
    if (
      existing.ownerId !== session.user.id &&
      session.user.role !== ROLES.ADMIN
    ) {
      return buildResponse({
        success: false,
        message: MESSAGES.AUTH.UNAUTHORIZED,
        status: 403,
        errors: ['Você não tem permissão para alterar o status deste projeto.'],
      });
    }

    const transition =
      status === ProjectStatus.BUSCANDO ? null : MANUAL_TRANSITIONS[status];

    if (!transition) {
      return buildResponse({
        success: false,
        message: MESSAGES.GENERAL.INVALID_DATA,
        status: 400,
        errors: [
          'O status só pode ser alterado manualmente para EM_ANDAMENTO ou CONCLUIDO.',
        ],
      });
    }

    if (existing.status !== transition.from) {
      return buildResponse({
        success: false,
        message: MESSAGES.GENERAL.INVALID_DATA,
        status: 400,
        errors: [transition.wrongStatus],
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      const totalProjectStacks = await tx.projectStack.count({
        where: { projectId },
      });
      const totalStackTaken = await tx.stackTaken.count({
        where: { projectId },
      });

      if (!transition.hasEnoughStacks(totalProjectStacks, totalStackTaken)) {
        return { error: transition.missingStacks };
      }

      // Só grava se o projeto ainda estiver no status de origem. Assim, duas
      // conclusões ao mesmo tempo (um duplo clique, por exemplo) não regravam
      // `completedAt`, que abre a janela de 14 dias do feedback (seção 8).
      const { count } = await tx.project.updateMany({
        where: { id: projectId, status: transition.from },
        // Iniciar a produção grava `startedAt` (#1188); concluir grava
        // `completedAt`.
        data:
          status === ProjectStatus.CONCLUIDO
            ? { status, completedAt: new Date() }
            : { status, startedAt: new Date() },
      });

      if (count === 0) {
        return { error: transition.wrongStatus };
      }

      return {
        project: await tx.project.findUniqueOrThrow({
          where: { id: projectId },
        }),
      };
    });

    if ('error' in result) {
      return buildResponse({
        success: false,
        message: MESSAGES.GENERAL.INVALID_DATA,
        status: 400,
        errors: [result.error],
      });
    }

    const updated = result.project;

    // se houver lógica de verificação pós-update
    await checkProjectStatus(projectId);

    return NextResponse.json(updated, { status: 200 });
  } catch (error) {
    logger.error(
      'Erro ao alterar status do projeto',
      'PATCH /api/team-project/user',
      {
        error: error instanceof Error ? error.message : String(error),
      }
    );

    return buildResponse({
      success: false,
      message: MESSAGES.PROJECT.INTERNAL_ERROR,
      status: 500,
      errors: [error instanceof Error ? error.message : String(error)],
    });
  }
}
