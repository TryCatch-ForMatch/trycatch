/**
 * @jest-environment node
 */

import { POST } from '@/app/api/user-admin/route';
import { PUT } from '@/app/api/user-admin/[id]/route';
import { checkAuth } from '@/lib/check-auth';
import { prisma } from '@/lib/prisma';
import { NextRequest } from 'next/server';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: {
      create: jest.fn(),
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

describe('rotas /api/user-admin com bio acima de 500 caracteres (#1176)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (checkAuth as jest.Mock).mockResolvedValue({
      authorized: true,
      session: { user: { id: 'admin-id', role: 'ADMIN' } },
    });
  });

  it('POST retorna 400 quando a bio tem 501 caracteres e não cria usuário', async () => {
    // A rota só devolve undefined sem sessão; aqui sempre há uma.
    const response = (await POST(
      createRequest({
        name: 'Usuário TryCatch',
        email: 'user@trycatch.dev',
        password: 'secret123',
        avatar: '',
        role: 'USER',
        bio: 'a'.repeat(501),
      })
    ))!;
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it('PUT /[id] retorna 400 quando a bio tem 501 caracteres e não atualiza usuário', async () => {
    // A rota só devolve undefined sem sessão; aqui sempre há uma.
    const response = (await PUT(
      createRequest({
        name: 'Usuário TryCatch',
        email: 'user@trycatch.dev',
        avatar: null,
        role: 'USER',
        bio: 'a'.repeat(501),
      }),
      createContext()
    ))!;
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });
});
