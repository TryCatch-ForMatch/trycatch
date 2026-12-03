import { prisma } from '@/lib/prisma';
import { ProjectStatus } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';
import { checkAuth } from '@/lib/check-auth';
import { z } from 'zod';
import { MESSAGES, buildResponse } from '@/constants/messages';
import { checkProjectStatus } from '@/lib/check-project-status';
import { getUserProjects } from '@/lib/dashboard.service';
import { ROLE_GROUPS } from '@/lib/roles';
import { logger } from '@/lib/logger';

const idSchema = z.string().min(25, 'ID inválido').max(36, 'ID inválido');

const updateStatusSchema = z.object({
  id: idSchema,
  status: z.enum(ProjectStatus),
});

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
  // PATCH -> alterar somente o status do projeto (ex: marcar como CONCLUIDO)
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

    if (existing.ownerId !== session.user.id && session.user.role !== 'ADMIN') {
      return buildResponse({
        success: false,
        message: MESSAGES.AUTH.UNAUTHORIZED,
        status: 403,
        errors: ['Você não tem permissão para alterar o status deste projeto.'],
      });
    }

    if (status !== ProjectStatus.CONCLUIDO) {
      return buildResponse({
        success: false,
        message: MESSAGES.GENERAL.INVALID_DATA,
        status: 400,
        errors: ['O encerramento manual só permite status CONCLUIDO.'],
      });
    }

    if (existing.ownerId !== session.user.id) {
      return buildResponse({
        success: false,
        message: MESSAGES.AUTH.UNAUTHORIZED,
        status: 403,
        errors: ['Apenas o owner pode concluir este projeto.'],
      });
    }

    if (existing.status !== ProjectStatus.EM_ANDAMENTO) {
      return buildResponse({
        success: false,
        message: MESSAGES.GENERAL.INVALID_DATA,
        status: 400,
        errors: ['Projeto só pode ser concluído em status EM_ANDAMENTO.'],
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      const totalProjectStacks = await tx.projectStack.count({
        where: { projectId },
      });
      const totalStackTaken = await tx.stackTaken.count({
        where: { projectId },
      });

      if (totalProjectStacks === 0 || totalStackTaken < totalProjectStacks) {
        return { error: 'STACKS_PENDENTES' as const };
      }

      // Só grava se o projeto ainda estiver EM_ANDAMENTO. Assim, duas
      // conclusões ao mesmo tempo (um duplo clique, por exemplo) não regravam
      // `completedAt`, que abre a janela de 14 dias do feedback (seção 8).
      const { count } = await tx.project.updateMany({
        where: { id: projectId, status: ProjectStatus.EM_ANDAMENTO },
        data: { status, completedAt: new Date() },
      });

      if (count === 0) {
        return { error: 'JA_CONCLUIDO' as const };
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
        errors: [
          result.error === 'STACKS_PENDENTES'
            ? 'Todas as stacks devem estar assumidas para concluir.'
            : 'Projeto só pode ser concluído em status EM_ANDAMENTO.',
        ],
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
