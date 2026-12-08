/**
 * @jest-environment node
 */

import { GET } from '@/app/api/feedback/received/route';
import { MESSAGES } from '@/constants/messages';
import { checkAuth } from '@/lib/check-auth';
import { getReceivedFeedback } from '@/lib/feedback-received.service';
import { logger } from '@/lib/logger';
import { ROLE_GROUPS } from '@/lib/roles';

jest.mock('@/lib/check-auth', () => ({ checkAuth: jest.fn() }));
jest.mock('@/lib/feedback-received.service', () => ({
  getReceivedFeedback: jest.fn(),
}));
jest.mock('@/lib/logger', () => ({ logger: { error: jest.fn() } }));

const mockedReceived = getReceivedFeedback as jest.Mock;

beforeEach(() => {
  jest.clearAllMocks();
});

describe('GET /api/feedback/received', () => {
  it('devolve as avaliações recebidas por quem está logado', async () => {
    (checkAuth as jest.Mock).mockResolvedValue({
      authorized: true,
      session: { user: { id: 'user-1', role: 'USER' } },
    });
    const projects = [{ projectId: 'p1', status: 'WAITING', feedbacks: [] }];
    mockedReceived.mockResolvedValue(projects);

    const response = (await GET()) as Response;
    const body = await response.json();

    expect(checkAuth).toHaveBeenCalledWith({ allowedRoles: ROLE_GROUPS.ALL });
    expect(mockedReceived).toHaveBeenCalledWith('user-1');
    expect(response.status).toBe(200);
    expect(body).toMatchObject({
      success: true,
      message: MESSAGES.FEEDBACK.FETCH_SUCCESS,
      data: projects,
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
    expect(mockedReceived).not.toHaveBeenCalled();
  });

  it('responde 500 e registra o erro quando a busca falha', async () => {
    (checkAuth as jest.Mock).mockResolvedValue({
      authorized: true,
      session: { user: { id: 'user-1', role: 'USER' } },
    });
    mockedReceived.mockRejectedValue(new Error('Banco fora'));

    const response = (await GET()) as Response;
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body.message).toBe(MESSAGES.FEEDBACK.INTERNAL_ERROR);
    expect(logger.error).toHaveBeenCalledWith(
      'Erro ao buscar avaliações recebidas:',
      'GET /api/feedback/received',
      { error: 'Banco fora' }
    );
  });
});
