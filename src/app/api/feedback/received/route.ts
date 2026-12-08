import { checkAuth } from '@/lib/check-auth';
import { MESSAGES, buildResponse } from '@/constants/messages';
import { ROLE_GROUPS } from '@/lib/roles';
import { logger } from '@/lib/logger';
import { getReceivedFeedback } from '@/lib/feedback-received.service';

// Avaliações recebidas pela pessoa logada, por projeto concluído. Antes da
// liberação, só a contagem e o que falta. Regras em
// `src/lib/feedback-received.service.ts`.
export async function GET() {
  const { authorized, response, session } = await checkAuth({
    allowedRoles: ROLE_GROUPS.ALL,
  });
  if (!authorized || !session) return response;

  try {
    const projects = await getReceivedFeedback(session.user.id);

    return buildResponse({
      success: true,
      message: MESSAGES.FEEDBACK.FETCH_SUCCESS,
      status: 200,
      data: projects,
    });
  } catch (error) {
    logger.error(
      'Erro ao buscar avaliações recebidas:',
      'GET /api/feedback/received',
      { error: error instanceof Error ? error.message : String(error) }
    );
    return buildResponse({
      success: false,
      message: MESSAGES.FEEDBACK.INTERNAL_ERROR,
      status: 500,
    });
  }
}
