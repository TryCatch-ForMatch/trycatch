/**
 * @jest-environment node
 */

import { GET } from '@/app/api/dashboard/summary/route';
import { checkAuth } from '@/lib/check-auth';
import { getDashboardSummary } from '@/lib/dashboard.service';
import { logger } from '@/lib/logger';
import { ROLE_GROUPS } from '@/lib/roles';

jest.mock('@/lib/dashboard.service', () => ({
  getDashboardSummary: jest.fn(),
}));

jest.mock('@/lib/check-auth', () => ({
  checkAuth: jest.fn(),
}));

jest.mock('@/lib/logger', () => ({
  logger: {
    error: jest.fn(),
  },
}));

const authorize = () =>
  (checkAuth as jest.Mock).mockResolvedValue({
    authorized: true,
    session: { user: { id: 'user-1', role: 'USER' } },
  });

describe('GET /api/dashboard/summary (#631)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('devolve os indicadores da própria pessoa', async () => {
    authorize();
    const summary = {
      projectsInProgress: 2,
      projectsCompleted: 3,
      behaviors: { count: 5, projects: 2 },
      portfolioPublic: true,
    };
    (getDashboardSummary as jest.Mock).mockResolvedValue(summary);

    const response = (await GET()) as Response;
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({
      success: true,
      message: 'Request realizada com sucesso',
      data: summary,
      errors: null,
    });
    expect(checkAuth).toHaveBeenCalledWith({
      allowedRoles: ROLE_GROUPS.ALL,
    });
    expect(getDashboardSummary).toHaveBeenCalledWith('user-1');
  });

  it('bloqueia quem não está autenticado', async () => {
    const authResponse = Response.json(
      { error: 'Não autenticado' },
      { status: 401 }
    );
    (checkAuth as jest.Mock).mockResolvedValue({
      authorized: false,
      response: authResponse,
    });

    const response = (await GET()) as Response;

    expect(response.status).toBe(401);
    expect(getDashboardSummary).not.toHaveBeenCalled();
  });

  it('devolve 500 e registra o erro quando a busca falha', async () => {
    authorize();
    (getDashboardSummary as jest.Mock).mockRejectedValue(
      new Error('Database error')
    );

    const response = (await GET()) as Response;
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body.success).toBe(false);
    expect(logger.error).toHaveBeenCalledWith(
      'Erro ao buscar resumo do dashboard:',
      'GET /api/dashboard/summary',
      { error: 'Database error' }
    );
  });
});
