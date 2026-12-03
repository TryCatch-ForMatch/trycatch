import { NextResponse, NextRequest } from 'next/server';
import { Prisma, ProjectStatus } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { checkAuth } from '@/lib/check-auth';
import { MESSAGES, buildResponse } from '@/constants/messages';
import { ROLE_GROUPS } from '@/lib/roles';
import { logger } from '@/lib/logger';
import { isFeedbackWindowOpen } from '@/lib/feedback-window';
import { createFeedbackSchema } from '@/lib/validations/feedback.schema';

export async function POST(request: NextRequest) {
  const { authorized, response, session } = await checkAuth({
    allowedRoles: ROLE_GROUPS.ALL,
  });
  if (!authorized || !session) return response;

  let body;
  try {
    body = await request.json();
  } catch (error) {
    logger.error('Erro ao fazer parse do body:', 'POST /api/feedback', {
      error: error instanceof Error ? error.message : String(error),
    });
    return buildResponse({
      success: false,
      message: MESSAGES.GENERAL.INVALID_DATA,
      status: 400,
    });
  }

  const parsed = createFeedbackSchema.safeParse(body);
  if (!parsed.success) {
    return buildResponse({
      success: false,
      message: MESSAGES.GENERAL.INVALID_DATA,
      errors: parsed.error.flatten().fieldErrors,
      status: 400,
    });
  }

  const { projectId, toUserId, attributes, comment, publicationAllowed } =
    parsed.data;
  const fromUserId = session.user.id;

  if (fromUserId === toUserId) {
    return buildResponse({
      success: false,
      message: MESSAGES.FEEDBACK.SELF_FEEDBACK,
      status: 400,
    });
  }

  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { status: true, completedAt: true },
    });
    if (!project) {
      return buildResponse({
        success: false,
        message: MESSAGES.PROJECT.NOT_FOUND,
        status: 404,
      });
    }

    if (project.status !== ProjectStatus.CONCLUIDO) {
      return buildResponse({
        success: false,
        message: MESSAGES.FEEDBACK.PROJECT_NOT_COMPLETED,
        status: 400,
      });
    }

    // Janela de 14 dias a partir da conclusão (seção 8).
    if (!isFeedbackWindowOpen(project.completedAt)) {
      return buildResponse({
        success: false,
        message: MESSAGES.FEEDBACK.WINDOW_CLOSED,
        status: 400,
      });
    }

    // Quem avalia e quem é avaliado precisam ter assumido stack no projeto.
    const participants = await prisma.stackTaken.findMany({
      where: { projectId, userId: { in: [fromUserId, toUserId] } },
      select: { userId: true },
    });
    const participantIds = new Set(participants.map(({ userId }) => userId));

    if (!participantIds.has(fromUserId) || !participantIds.has(toUserId)) {
      return buildResponse({
        success: false,
        message: MESSAGES.FEEDBACK.NO_PARTICIPATION,
        status: 400,
      });
    }

    const existingFeedback = await prisma.feedback.findUnique({
      where: {
        projectId_fromUserId_toUserId: { projectId, fromUserId, toUserId },
      },
      select: { id: true },
    });
    if (existingFeedback) {
      return buildResponse({
        success: false,
        message: MESSAGES.FEEDBACK.ALREADY_GIVEN,
        status: 400,
      });
    }

    // A avaliação e os comportamentos são gravados juntos: a escrita aninhada
    // do Prisma roda numa única transação. A resposta nunca inclui
    // `fromUserId` (seção 7).
    const feedback = await prisma.feedback.create({
      data: {
        projectId,
        fromUserId,
        toUserId,
        comment,
        publicationAllowed,
        attributes: {
          create: attributes.map((attribute) => ({ attribute })),
        },
      },
      select: {
        id: true,
        projectId: true,
        toUserId: true,
        comment: true,
        publicationAllowed: true,
        createdAt: true,
        attributes: { select: { attribute: true } },
      },
    });

    return buildResponse({
      success: true,
      message: MESSAGES.FEEDBACK.CREATED,
      status: 201,
      data: {
        ...feedback,
        attributes: feedback.attributes.map(({ attribute }) => attribute),
      },
    });
  } catch (error) {
    // Duas avaliações iguais ao mesmo tempo: o índice único do banco barra a
    // segunda, e ela recebe a mesma resposta de "já avaliou".
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      return buildResponse({
        success: false,
        message: MESSAGES.FEEDBACK.ALREADY_GIVEN,
        status: 400,
      });
    }

    logger.error('Erro ao criar feedback:', 'POST /api/feedback', {
      error: error instanceof Error ? error.message : String(error),
    });
    return buildResponse({
      success: false,
      message: MESSAGES.FEEDBACK.INTERNAL_ERROR,
      status: 500,
    });
  }
}

// Só ADMIN: a resposta traz a autoria das avaliações (`fromUser`), que nunca é
// exibida para quem participa (seção 7), e ignora a regra de liberação
// (seção 8). Quem recebe avaliações usa as rotas próprias da v2.
export async function GET(request: NextRequest) {
  const { authorized, response } = await checkAuth({
    allowedRoles: ROLE_GROUPS.ADMIN,
  });
  if (!authorized) return response;

  let searchParams: URLSearchParams;
  try {
    const url = new URL(request.url);
    searchParams = url.searchParams;
  } catch (error) {
    logger.error('Erro ao ler os parâmetros da URL:', 'GET /api/feedback', {
      error: error instanceof Error ? error.message : String(error),
    });
    return buildResponse({
      success: false,
      message: MESSAGES.GENERAL.INVALID_ID,
      errors: { url: 'URL inválida' },
      status: 400,
    });
  }

  const projectId = searchParams.get('projectId');
  if (!projectId) {
    return buildResponse({
      success: false,
      message: MESSAGES.GENERAL.INVALID_DATA,
      errors: { projectId: 'Parâmetro projectId é obrigatório.' },
      status: 400,
    });
  }

  try {
    const feedbacks = await prisma.feedback.findMany({
      where: { projectId },
      include: {
        fromUser: true,
        toUser: true,
        stackTaken: {
          include: {
            stack: true,
            project: true,
          },
        },
      },
    });

    return NextResponse.json(feedbacks, { status: 200 });
  } catch (error) {
    logger.error('Erro ao buscar feedbacks:', 'GET /api/feedback', {
      error: error instanceof Error ? error.message : String(error),
    });
    return buildResponse({
      success: false,
      message: MESSAGES.FEEDBACK.INTERNAL_ERROR,
      errors: process.env.NODE_ENV === 'development' ? error : undefined,
      status: 500,
    });
  }
}
