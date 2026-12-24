/**
 * @jest-environment node
 */

import { PUT } from '@/app/api/user/[id]/route';
import { checkAuth } from '@/lib/check-auth';
import { prisma } from '@/lib/prisma';
import { NextRequest } from 'next/server';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  },
}));

jest.mock('@/lib/check-auth', () => ({
  checkAuth: jest.fn(),
}));

jest.mock('@/lib/logger', () => ({
  logger: {
    error: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
  },
}));

const userId = 'user-12345678901234567890';

const createRequest = (body: unknown) =>
  ({
    json: async () => body,
  }) as unknown as NextRequest;

const createContext = () => ({
  params: Promise.resolve({ id: userId }),
});

const validPayload = {
  name: 'Usuário TryCatch',
  email: 'user@trycatch.dev',
  password: '',
  avatar: null,
  linkedin: '',
  github: '',
};

describe('PUT /api/user/[id] com bio acima de 500 caracteres (#1176)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (checkAuth as jest.Mock).mockResolvedValue({
      authorized: true,
      session: { user: { id: userId, role: 'USER' } },
    });
  });

  it('retorna 400 quando a bio tem 501 caracteres e não atualiza o perfil', async () => {
    // A rota só devolve undefined sem sessão; aqui sempre há uma.
    const response = (await PUT(
      createRequest({ ...validPayload, bio: 'a'.repeat(501) }),
      createContext()
    ))!;
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });
});
