import { checkAuth } from '@/lib/check-auth';
import { MESSAGES, buildResponse } from '@/constants/messages';
import { ROLE_GROUPS } from '@/lib/roles';
import { logger } from '@/lib/logger';
import { getPendingFeedback } from '@/lib/feedback-pending.service';

// Avaliações que a pessoa logada ainda deve, por projeto com a janela aberta.
// Regras em `src/lib/feedback-pending.service.ts`.
export async function GET() {
  const { authorized, response, session } = await checkAuth({
    allowedRoles: ROLE_GROUPS.ALL,
  });
  if (!authorized || !session) return response;

  try {
    const projects = await getPendingFeedback(session.user.id);

    return buildResponse({
      success: true,
      message: MESSAGES.FEEDBACK.FETCH_SUCCESS,
      status: 200,
      data: projects,
    });
  } catch (error) {
    logger.error(
      'Erro ao buscar avaliações pendentes:',
      'GET /api/feedback/pending',
      { error: error instanceof Error ? error.message : String(error) }
    );
    return buildResponse({
      success: false,
      message: MESSAGES.FEEDBACK.INTERNAL_ERROR,
      status: 500,
    });
  }
}
