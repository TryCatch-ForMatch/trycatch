/**
 * @jest-environment node
 */

import { GET } from '@/app/api/feedback/pending/route';
import { MESSAGES } from '@/constants/messages';
import { checkAuth } from '@/lib/check-auth';
import { getPendingFeedback } from '@/lib/feedback-pending.service';
import { logger } from '@/lib/logger';
import { ROLE_GROUPS } from '@/lib/roles';

jest.mock('@/lib/check-auth', () => ({ checkAuth: jest.fn() }));
jest.mock('@/lib/feedback-pending.service', () => ({
  getPendingFeedback: jest.fn(),
}));
jest.mock('@/lib/logger', () => ({ logger: { error: jest.fn() } }));

const mockedPending = getPendingFeedback as jest.Mock;

function authorize(userId = 'user-1') {
  (checkAuth as jest.Mock).mockResolvedValue({
    authorized: true,
    session: { user: { id: userId, role: 'USER' } },
  });
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe('GET /api/feedback/pending', () => {
  it('devolve as pendências de quem está logado', async () => {
    authorize('user-1');
    const pending = [{ projectId: 'p1', pending: [] }];
    mockedPending.mockResolvedValue(pending);

    const response = (await GET()) as Response;
    const body = await response.json();

    expect(checkAuth).toHaveBeenCalledWith({ allowedRoles: ROLE_GROUPS.ALL });
    expect(mockedPending).toHaveBeenCalledWith('user-1');
    expect(response.status).toBe(200);
    expect(body).toMatchObject({
      success: true,
      message: MESSAGES.FEEDBACK.FETCH_SUCCESS,
      data: pending,
    });
  });

  it('não consulta nada sem sessão', async () => {
    const unauthorized = new Response(null, { status: 401 });
    (checkAuth as jest.Mock).mockResolvedValue({
      authorized: false,
      response: unauthorized,
    });

    const response = await GET();

    expect(response).toBe(unauthorized);
    expect(mockedPending).not.toHaveBeenCalled();
  });

  it('registra erro estruturado quando a busca falha', async () => {
    authorize();
    mockedPending.mockRejectedValue(new Error('Database failed'));

    const response = (await GET()) as Response;
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body.message).toBe(MESSAGES.FEEDBACK.INTERNAL_ERROR);
    expect(logger.error).toHaveBeenCalledWith(
      'Erro ao buscar avaliações pendentes:',
      'GET /api/feedback/pending',
      { error: 'Database failed' }
    );
  });
});
