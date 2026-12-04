import { NextRequest } from 'next/server';
import { FeedbackReportType } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { checkAuth } from '@/lib/check-auth';
import { MESSAGES, buildResponse } from '@/constants/messages';
import { ROLE_GROUPS } from '@/lib/roles';
import { logger } from '@/lib/logger';
import { createFeedbackReportSchema } from '@/lib/validations/feedback.schema';

// A resposta devolve só os dados da própria denúncia: nunca quem foi relatado,
// quem escreveu o texto denunciado ou qualquer dado de outra pessoa.
const reportSelect = {
  id: true,
  type: true,
  status: true,
  createdAt: true,
} as const;

/**
 * Registra uma denúncia de feedback (seção 7.1 do documento de feedback).
 * A apuração pelo ADMIN fica em outra rota. Quem foi citado não é avisado.
 */
export async function POST(request: NextRequest) {
  const { authorized, response, session } = await checkAuth({
    allowedRoles: ROLE_GROUPS.ALL,
  });
  if (!authorized || !session) return response;

  let body;
  try {
    body = await request.json();
  } catch {
    return buildResponse({
      success: false,
      message: MESSAGES.GENERAL.INVALID_DATA,
      status: 400,
    });
  }

  const parsed = createFeedbackReportSchema.safeParse(body);
  if (!parsed.success) {
    return buildResponse({
      success: false,
      message: MESSAGES.GENERAL.INVALID_DATA,
      errors: parsed.error.flatten().fieldErrors,
      status: 400,
    });
  }

  const data = parsed.data;
  const reporterId = session.user.id;

  try {
    if (data.type === 'TEAM_MEMBER') {
      if (data.reportedUserId === reporterId) {
        return buildResponse({
          success: false,
          message: MESSAGES.FEEDBACK.REPORT_SELF,
          status: 400,
        });
      }

      // Quem relata e quem é relatado precisam ter assumido stack no projeto.
      const participants = await prisma.stackTaken.findMany({
        where: {
          projectId: data.projectId,
          userId: { in: [reporterId, data.reportedUserId] },
        },
        select: { userId: true },
      });
      const participantIds = new Set(participants.map(({ userId }) => userId));

      if (
        !participantIds.has(reporterId) ||
        !participantIds.has(data.reportedUserId)
      ) {
        return buildResponse({
          success: false,
          message: MESSAGES.FEEDBACK.NO_PARTICIPATION,
          status: 400,
        });
      }

      const report = await prisma.feedbackReport.create({
        data: {
          type: FeedbackReportType.TEAM_MEMBER,
          projectId: data.projectId,
          reporterId,
          reportedUserId: data.reportedUserId,
          reason: data.reason,
        },
        select: reportSelect,
      });

      return buildResponse({
        success: true,
        message: MESSAGES.FEEDBACK.REPORT_CREATED,
        status: 201,
        data: report,
      });
    }

    const feedback = await prisma.feedback.findUnique({
      where: { id: data.feedbackId },
      select: { projectId: true, toUserId: true },
    });

    // Só quem recebeu denuncia. Para as outras pessoas, a resposta é a mesma de
    // um feedback inexistente, para não revelar que ele existe.
    if (!feedback || feedback.toUserId !== reporterId) {
      return buildResponse({
        success: false,
        message: MESSAGES.FEEDBACK.NOT_FOUND,
        status: 404,
      });
    }

    // `reportedUserId` fica vazio: a autoria do texto só é consultada pelo
    // ADMIN na apuração, com o acesso registrado (seção 6.6 da governança).
    const report = await prisma.feedbackReport.create({
      data: {
        type: FeedbackReportType.RECEIVED_TEXT,
        projectId: feedback.projectId,
        reporterId,
        feedbackId: data.feedbackId,
        reason: data.reason,
      },
      select: reportSelect,
    });

    return buildResponse({
      success: true,
      message: MESSAGES.FEEDBACK.REPORT_CREATED,
      status: 201,
      data: report,
    });
  } catch (error) {
    logger.error('Erro ao registrar denúncia:', 'POST /api/feedback/report', {
      error: error instanceof Error ? error.message : String(error),
    });
    return buildResponse({
      success: false,
      message: MESSAGES.FEEDBACK.INTERNAL_ERROR,
      status: 500,
    });
  }
}
