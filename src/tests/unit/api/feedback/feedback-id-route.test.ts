/**
 * @jest-environment node
 */

import { GET } from '@/app/api/feedback/[id]/route';
import { checkAuth } from '@/lib/check-auth';
import { prisma } from '@/lib/prisma';
import { ROLE_GROUPS } from '@/lib/roles';
import { NextRequest } from 'next/server';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    feedback: {
      findUnique: jest.fn(),
    },
  },
}));

jest.mock('@/lib/check-auth', () => ({
  checkAuth: jest.fn(),
}));

jest.mock('@/lib/logger', () => ({
  logger: {
    error: jest.fn(),
  },
}));

const request = {} as NextRequest;
const context = { params: Promise.resolve({ id: 'feedback-1' }) };

describe('GET /api/feedback/[id]', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('é restrita a ADMIN, porque devolve a autoria', async () => {
    (checkAuth as jest.Mock).mockResolvedValue({
      authorized: true,
      session: { user: { id: 'admin-1', role: 'ADMIN' } },
    });
    (prisma.feedback.findUnique as jest.Mock).mockResolvedValue({
      id: 'feedback-1',
    });

    const response = (await GET(request, context)) as Response;

    expect(checkAuth).toHaveBeenCalledWith({
      allowedRoles: ROLE_GROUPS.ADMIN,
    });
    expect(response.status).toBe(200);
  });

  it('não consulta o banco quando a pessoa não é ADMIN', async () => {
    const forbidden = new Response(null, { status: 403 });
    (checkAuth as jest.Mock).mockResolvedValue({
      authorized: false,
      response: forbidden,
    });

    const response = await GET(request, context);

    expect(response).toBe(forbidden);
    expect(prisma.feedback.findUnique).not.toHaveBeenCalled();
  });
});
