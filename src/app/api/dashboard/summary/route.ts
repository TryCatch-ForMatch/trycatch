import { MESSAGES, buildResponse } from '@/constants/messages';
import { checkAuth } from '@/lib/check-auth';
import { getDashboardSummary } from '@/lib/dashboard.service';
import { logger } from '@/lib/logger';
import { ROLE_GROUPS } from '@/lib/roles';

export async function GET() {
  const auth = await checkAuth({
    allowedRoles: ROLE_GROUPS.ALL,
  });

  if (!auth.authorized || !auth.session) return auth.response;

  try {
    const summary = await getDashboardSummary(auth.session.user.id);

    return buildResponse({
      success: true,
      message: MESSAGES.GENERAL.SUCCESS,
      data: summary,
      status: 200,
    });
  } catch (error) {
    logger.error(
      'Erro ao buscar resumo do dashboard:',
      'GET /api/dashboard/summary',
      {
        error: error instanceof Error ? error.message : String(error),
      }
    );

    return buildResponse({
      success: false,
      message: MESSAGES.GENERAL.INTERNAL_ERROR,
      status: 500,
      errors: [error instanceof Error ? error.message : String(error)],
    });
  }
}
