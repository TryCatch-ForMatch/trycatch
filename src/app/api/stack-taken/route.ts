import { NextRequest, NextResponse } from 'next/server';
import { ProjectStatus } from '@prisma/client';
import { checkAuth } from '@/lib/check-auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';
import { MESSAGES, buildResponse } from '@/constants/messages';
import { checkProjectStatus } from '@/lib/check-project-status';
import { ROLE_GROUPS, ROLES } from '@/lib/roles';
import { logger } from '@/lib/logger';

const createStackTakenSchema = z.object({
  projectId: z.string().min(25, 'ID inválido').max(36, 'ID inválido'),
  projectStackId: z.string().min(25, 'ID inválido').max(36, 'ID inválido'),
  stackId: z.string().min(25, 'ID inválido').max(36, 'ID inválido'),
  // Só o ADMIN envia outra pessoa (#1010); sem `userId`, é quem está logado.
  userId: z.string().min(25, 'ID inválido').max(36, 'ID inválido').optional(),
});

export async function POST(request: NextRequest) {
  const { authorized, response, session } = await checkAuth({
    allowedRoles: ROLE_GROUPS.ALL,
  });
  if (!authorized || !session) return response;

  const body = await request.json();
  const parsed = createStackTakenSchema.safeParse(body);

  if (!parsed.success) {
    return buildResponse({
      success: false,
      message: MESSAGES.GENERAL.INVALID_DATA,
      errors: parsed.error.issues,
      status: 400,
    });
  }

  const { projectId, projectStackId, stackId } = parsed.data;
  const targetUserId = parsed.data.userId ?? session.user.id;
  const isAssignment = targetUserId !== session.user.id;

  if (isAssignment && session.user.role !== ROLES.ADMIN) {
    return buildResponse({
      success: false,
      message: MESSAGES.AUTH.UNAUTHORIZED,
      status: 403,
      errors: [MESSAGES.STACK_TAKEN.ASSIGN_ADMIN_ONLY],
    });
  }

  try {
    logger.info('Dados recebidos:', 'POST /api/stack-taken', {
      projectId,
      projectStackId,
      stackId,
      userId: session.user.id,
      targetUserId,
    });

    if (isAssignment) {
      const assignee = await prisma.user.findUnique({
        where: { id: targetUserId },
        select: { isActive: true },
      });
      if (!assignee?.isActive) {
        return buildResponse({
          success: false,
          message: MESSAGES.STACK_TAKEN.ASSIGNEE_UNAVAILABLE,
          status: 400,
        });
      }
    }

    const projectExists = await prisma.project.findUnique({
      where: { id: projectId },
    });
    if (!projectExists) {
      return buildResponse({
        success: false,
        message: MESSAGES.PROJECT.NOT_FOUND,
        status: 400,
        errors: ['Projeto não encontrado'],
      });
    }

    // Com o projeto concluído, a equipe fica congelada: ela é quem avalia e é
    // avaliada no ciclo de feedback (seções 8 e 10.1 do documento de feedback).
    if (projectExists.status === ProjectStatus.CONCLUIDO) {
      return buildResponse({
        success: false,
        message: MESSAGES.STACK_TAKEN.PROJECT_COMPLETED,
        status: 400,
      });
    }

    const projectStackExists = await prisma.projectStack.findUnique({
      where: { id: projectStackId },
    });
    if (!projectStackExists) {
      return buildResponse({
        success: false,
        message: MESSAGES.STACK_TAKEN.NOT_FOUND,
        status: 400,
        errors: ['ProjectStack não encontrada'],
      });
    }

    // A vaga precisa ser do projeto informado e ter a stack informada (#1047).
    if (projectStackExists.projectId !== projectId) {
      return buildResponse({
        success: false,
        message: MESSAGES.STACK_TAKEN.PROJECT_STACK_MISMATCH,
        status: 400,
      });
    }
    if (projectStackExists.stackId !== stackId) {
      return buildResponse({
        success: false,
        message: MESSAGES.STACK_TAKEN.STACK_MISMATCH,
        status: 400,
      });
    }

    const stackExists = await prisma.stack.findUnique({
      where: { id: stackId },
    });
    if (!stackExists) {
      return buildResponse({
        success: false,
        message: MESSAGES.TECH_STACK.NOT_FOUND,
        status: 400,
        errors: ['Stack não encontrada'],
      });
    }

    const alreadyTaken = await prisma.stackTaken.findFirst({
      where: { projectStackId },
    });
    if (alreadyTaken) {
      return buildResponse({
        success: false,
        message: MESSAGES.STACK_TAKEN.ALREADY_TAKEN,
        status: 400,
      });
    }

    const newStackTaken = await prisma.stackTaken.create({
      data: {
        userId: targetUserId,
        projectId,
        projectStackId,
        stackId,
      },
    });

    await checkProjectStatus(projectId);

    return buildResponse({
      success: true,
      message: isAssignment
        ? MESSAGES.STACK_TAKEN.ASSIGNED
        : MESSAGES.STACK_TAKEN.CREATED,
      data: newStackTaken,
      status: 201,
    });
  } catch (error) {
    logger.error('Erro ao criar StackTaken:', 'POST /api/stack-taken', {
      error: error instanceof Error ? error.message : String(error),
    });
    return buildResponse({
      success: false,
      message: MESSAGES.STACK_TAKEN.INTERNAL_ERROR,
      status: 500,
      errors: ['Erro ao criar StackTaken'],
    });
  }
}

export async function GET(request: NextRequest) {
  const { authorized, response, session } = await checkAuth({
    allowedRoles: ROLE_GROUPS.ALL,
  });
  if (!authorized || !session) return response;

  const { searchParams } = new URL(request.url);
  const projectId = searchParams.get('projectId');

  try {
    const stackTakens = await prisma.stackTaken.findMany({
      where: projectId ? { projectId } : { userId: session.user.id },
      include: {
        stack: true,
        project: true,
        projectStack: true,
      },
    });

    return NextResponse.json(stackTakens, { status: 200 });
  } catch (error) {
    logger.error('Erro ao buscar StackTakens:', 'GET /api/stack-taken', {
      error: error instanceof Error ? error.message : String(error),
    });
    return buildResponse({
      success: false,
      message: MESSAGES.STACK_TAKEN.INTERNAL_ERROR,
      status: 500,
      errors: ['Erro ao buscar StackTakens'],
    });
  }
}
