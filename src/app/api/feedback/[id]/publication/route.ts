import { NextRequest } from 'next/server';
import { checkAuth } from '@/lib/check-auth';
import { MESSAGES, buildResponse } from '@/constants/messages';
import { ROLE_GROUPS } from '@/lib/roles';
import { logger } from '@/lib/logger';
import { prisma } from '@/lib/prisma';
import { getReleaseInfo, isReleased } from '@/lib/feedback-received.service';
import { updateFeedbackPublicationSchema } from '@/lib/validations/feedback.schema';

const CONTEXT = 'PATCH /api/feedback/[id]/publication';

/**
 * A pessoa avaliada escolhe se um texto recebido aparece no portfólio (seção
 * 6.3 do documento de feedback). Só textos que o autor autorizou, destinados a
 * ela e já liberados. Tirar do portfólio é sempre permitido.
 */
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { authorized, response, session } = await checkAuth({
    allowedRoles: ROLE_GROUPS.ALL,
  });
  if (!authorized || !session) return response;

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = updateFeedbackPublicationSchema.safeParse(body);

  if (!parsed.success) {
    return buildResponse({
      success: false,
      message: MESSAGES.GENERAL.INVALID_DATA,
      status: 400,
      errors: parsed.error.issues.map((issue) => issue.message),
    });
  }

  const { published } = parsed.data;
  const userId = session.user.id;

  try {
    const feedback = await prisma.feedback.findUnique({
      where: { id },
      select: {
        id: true,
        projectId: true,
        toUserId: true,
        comment: true,
        publicationAllowed: true,
        hiddenByAdmin: true,
      },
    });

    // Avaliação de outra pessoa ou ocultada pela administração: 404, para não
    // revelar que ela existe.
    if (!feedback || feedback.toUserId !== userId || feedback.hiddenByAdmin) {
      return buildResponse({
        success: false,
        message: MESSAGES.FEEDBACK.NOT_FOUND,
        status: 404,
      });
    }

    if (published) {
      if (!feedback.publicationAllowed || !feedback.comment) {
        return buildResponse({
          success: false,
          message: MESSAGES.FEEDBACK.PUBLICATION_NOT_ALLOWED,
          status: 400,
        });
      }

      const info = (await getReleaseInfo(userId, [feedback.projectId])).get(
        feedback.projectId
      );
      if (!info || !isReleased(info)) {
        return buildResponse({
          success: false,
          message: MESSAGES.FEEDBACK.NOT_RELEASED,
          status: 403,
        });
      }
    }

    const updated = await prisma.feedback.update({
      where: { id: feedback.id },
      data: { publishedByReceiver: published },
      select: { id: true, publishedByReceiver: true },
    });

    return buildResponse({
      success: true,
      message: MESSAGES.FEEDBACK.PUBLICATION_UPDATED,
      status: 200,
      data: updated,
    });
  } catch (error) {
    logger.error('Erro ao atualizar a publicação do texto:', CONTEXT, {
      error: error instanceof Error ? error.message : String(error),
    });
    return buildResponse({
      success: false,
      message: MESSAGES.FEEDBACK.INTERNAL_ERROR,
      status: 500,
    });
  }
}
