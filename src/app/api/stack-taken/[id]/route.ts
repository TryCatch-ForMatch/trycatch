import { NextRequest, NextResponse } from 'next/server';
import { ProjectStatus } from '@prisma/client';
import { checkAuth } from '@/lib/check-auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { MESSAGES, buildResponse } from '@/constants/messages';
import { checkProjectStatus } from '@/lib/check-project-status';
import { ROLE_GROUPS } from '@/lib/roles';
import { logger } from '@/lib/logger';
import { PUBLIC_USER_SELECT } from '@/lib/public-user-select';

const updateStackTakenSchema = z.object({
  projectStackId: z.string().min(1, 'ID inválido.'),
  stackId: z.string().min(1, 'ID inválido.'),
});

const idSchema = z.string().min(1, 'ID inválido.');

// Com o projeto concluído, a equipe fica congelada: ela é quem avalia e é
// avaliada no ciclo de feedback (seções 8 e 10.1 do documento de feedback).
function completedProjectResponse() {
  return buildResponse({
    success: false,
    message: MESSAGES.STACK_TAKEN.PROJECT_COMPLETED,
    status: 400,
  });
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params;
  const { authorized, response, session } = await checkAuth({
    allowedRoles: ROLE_GROUPS.ALL,
  });
  if (!authorized || !session) return response;

  const idParse = idSchema.safeParse(params.id);
  if (!idParse.success) {
    return buildResponse({
      success: false,
      message: MESSAGES.GENERAL.INVALID_DATA,
      status: 400,
      errors: { id: ['ID inválido'] },
    });
  }

  try {
    const stackTaken = await prisma.stackTaken.findUnique({
      where: { id: params.id },
      include: {
        stack: true,
        project: true,
        projectStack: true,
        user: { select: PUBLIC_USER_SELECT },
      },
    });

    if (!stackTaken) {
      return buildResponse({
        success: false,
        message: MESSAGES.STACK_TAKEN.NOT_FOUND,
        status: 404,
        errors: { id: ['StackTaken não encontrado'] },
      });
    }

    return NextResponse.json(stackTaken, { status: 200 });
  } catch (error) {
    logger.error('Unexpected error', 'GET /api/stack-taken/[id]', {
      error: error instanceof Error ? error.message : String(error),
    });
    return buildResponse({
      success: false,
      message: MESSAGES.STACK_TAKEN.INTERNAL_ERROR,
      status: 500,
      errors: { error: ['Erro ao buscar StackTaken'] },
    });
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params;
  const { authorized, response, session } = await checkAuth({
    allowedRoles: ROLE_GROUPS.ALL,
  });
  if (!authorized || !session) return response;

  const body = await request.json();
  const parsed = updateStackTakenSchema.safeParse(body);

  if (!parsed.success) {
    return buildResponse({
      success: false,
      message: MESSAGES.GENERAL.INVALID_DATA,
      status: 400,
      errors: parsed.error.flatten().fieldErrors,
    });
  }

  try {
    const existing = await prisma.stackTaken.findUnique({
      where: { id: params.id },
      include: { project: { select: { status: true } } },
    });

    if (!existing) {
      return buildResponse({
        success: false,
        message: MESSAGES.STACK_TAKEN.NOT_FOUND,
        status: 404,
      });
    }

    if (existing.userId !== session.user.id && session.user.role !== 'ADMIN') {
      return buildResponse({
        success: false,
        message: MESSAGES.AUTH.UNAUTHORIZED,
        status: 403,
        errors: { authorization: ['Ação não permitida'] },
      });
    }

    if (existing.project.status === ProjectStatus.CONCLUIDO) {
      return completedProjectResponse();
    }

    const updated = await prisma.stackTaken.update({
      where: { id: params.id },
      data: parsed.data,
    });

    await checkProjectStatus(existing.projectId);

    return NextResponse.json(updated, { status: 200 });
  } catch (error) {
    logger.error('Erro ao atualizar StackTaken:', 'PUT /api/stack-taken/[id]', {
      error: error instanceof Error ? error.message : String(error),
    });
    return buildResponse({
      success: false,
      message: MESSAGES.STACK_TAKEN.INTERNAL_ERROR,
      status: 500,
      errors: { error: ['Erro ao atualizar StackTaken'] },
    });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params;
  const { authorized, response, session } = await checkAuth({
    allowedRoles: ROLE_GROUPS.ALL,
  });
  if (!authorized || !session) return response;

  try {
    const existing = await prisma.stackTaken.findUnique({
      where: { id: params.id },
      include: { project: { select: { status: true } } },
    });

    if (!existing) {
      return buildResponse({
        success: false,
        message: MESSAGES.STACK_TAKEN.NOT_FOUND,
        status: 404,
      });
    }

    if (existing.userId !== session.user.id && session.user.role !== 'ADMIN') {
      return buildResponse({
        success: false,
        message: MESSAGES.AUTH.UNAUTHORIZED,
        status: 403,
        errors: { authorization: ['Ação não permitida'] },
      });
    }

    if (existing.project.status === ProjectStatus.CONCLUIDO) {
      return completedProjectResponse();
    }

    await prisma.stackTaken.delete({
      where: { id: params.id },
    });

    await checkProjectStatus(existing.projectId);

    return buildResponse({
      success: true,
      message: MESSAGES.STACK_TAKEN.DELETED,
      status: 200,
    });
  } catch (error) {
    logger.error(
      'Erro ao excluir StackTaken:',
      'DELETE /api/stack-taken/[id]',
      { error: error instanceof Error ? error.message : String(error) }
    );
    return buildResponse({
      success: false,
      message: MESSAGES.STACK_TAKEN.INTERNAL_ERROR,
      status: 500,
      errors: { error: ['Erro ao excluir StackTaken'] },
    });
  }
}
