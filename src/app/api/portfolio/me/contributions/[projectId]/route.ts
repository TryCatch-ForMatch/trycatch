import { NextRequest } from 'next/server';
import { checkAuth } from '@/lib/check-auth';
import { ROLE_GROUPS } from '@/lib/roles';
import { MESSAGES, buildResponse } from '@/constants/messages';
import { logger } from '@/lib/logger';
import { contributionInputSchema } from '@/lib/validations/contribution.schema';
import {
  ContributionError,
  type ContributionErrorCode,
  deleteContribution,
  saveContribution,
} from '@/lib/project-contribution.service';

const CONTEXT_PUT = 'PUT /api/portfolio/me/contributions/[projectId]';
const CONTEXT_DELETE = 'DELETE /api/portfolio/me/contributions/[projectId]';

type RouteContext = { params: Promise<{ projectId: string }> };

const ERROR_RESPONSES: Record<
  ContributionErrorCode,
  { status: number; message: string }
> = {
  PROJECT_NOT_FOUND: { status: 404, message: MESSAGES.PROJECT.NOT_FOUND },
  NOT_MEMBER: {
    status: 403,
    message: MESSAGES.PORTFOLIO.CONTRIBUTION_NOT_MEMBER,
  },
  NOT_COMPLETED: {
    status: 409,
    message: MESSAGES.PORTFOLIO.CONTRIBUTION_NOT_COMPLETED,
  },
  INVALID_SKILL: {
    status: 400,
    message: MESSAGES.PORTFOLIO.CONTRIBUTION_INVALID_SKILL,
  },
};

function handleError(
  error: unknown,
  context: string,
  ids: { userId: string; projectId: string }
) {
  if (error instanceof ContributionError) {
    const { status, message } = ERROR_RESPONSES[error.code];
    logger.warn('Contribution refused', context, { ...ids, code: error.code });
    return buildResponse({ success: false, message, status });
  }

  logger.error('Unexpected error on contribution', context, {
    ...ids,
    error: error instanceof Error ? error.message : String(error),
  });
  return buildResponse({
    success: false,
    message: MESSAGES.PORTFOLIO.INTERNAL_ERROR,
    status: 500,
  });
}

/** Cria ou substitui a contribuição da pessoa no projeto (#1189). */
export async function PUT(request: NextRequest, context: RouteContext) {
  const { authorized, response, session } = await checkAuth({
    allowedRoles: ROLE_GROUPS.ALL,
  });
  if (!authorized || !session) return response;

  const userId = session.user.id;
  const { projectId } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return buildResponse({
      success: false,
      message: MESSAGES.GENERAL.INVALID_DATA,
      status: 400,
    });
  }

  const parsed = contributionInputSchema.safeParse(body);
  if (!parsed.success) {
    return buildResponse({
      success: false,
      message: MESSAGES.GENERAL.INVALID_DATA,
      errors: parsed.error.format(),
      status: 400,
    });
  }

  try {
    const saved = await saveContribution(userId, projectId, parsed.data);
    // O texto nunca vai para o log: é conteúdo da pessoa.
    logger.info('Contribution saved', CONTEXT_PUT, {
      userId,
      projectId,
      deleted: saved === null,
      skills: parsed.data.skillIds.length,
    });

    return buildResponse({
      success: true,
      message: saved
        ? MESSAGES.PORTFOLIO.CONTRIBUTION_SAVED
        : MESSAGES.PORTFOLIO.CONTRIBUTION_DELETED,
      data: saved,
      status: 200,
    });
  } catch (error) {
    return handleError(error, CONTEXT_PUT, { userId, projectId });
  }
}

/** Apaga a contribuição da pessoa no projeto (#1189). */
export async function DELETE(_request: NextRequest, context: RouteContext) {
  const { authorized, response, session } = await checkAuth({
    allowedRoles: ROLE_GROUPS.ALL,
  });
  if (!authorized || !session) return response;

  const userId = session.user.id;
  const { projectId } = await context.params;

  try {
    await deleteContribution(userId, projectId);
    logger.info('Contribution deleted', CONTEXT_DELETE, { userId, projectId });
    return buildResponse({
      success: true,
      message: MESSAGES.PORTFOLIO.CONTRIBUTION_DELETED,
      status: 200,
    });
  } catch (error) {
    return handleError(error, CONTEXT_DELETE, { userId, projectId });
  }
}
