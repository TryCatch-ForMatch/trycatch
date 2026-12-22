/**
 * @jest-environment node
 */

import { PATCH } from '@/app/api/portfolio/me/route';
import { prisma } from '@/lib/prisma';
import { checkAuth } from '@/lib/check-auth';
import { NextRequest } from 'next/server';

// A rota grava dentro de `prisma.$transaction`; o mock roda o callback com o
// próprio `prisma` como `tx`. O teste de falha usa um `tx` separado.

jest.mock('@/lib/prisma', () => {
  const prisma = {
    user: {
      update: jest.fn(),
      findUnique: jest.fn(),
    },
    userSkill: {
      deleteMany: jest.fn(),
      createMany: jest.fn(),
    },
    userCertificate: {
      deleteMany: jest.fn(),
      createMany: jest.fn(),
    },
    $transaction: jest.fn(),
  };
  prisma.$transaction.mockImplementation(
    (callback: (tx: typeof prisma) => unknown) => callback(prisma)
  );
  return { prisma };
});

jest.mock('@/lib/logger', () => ({
  logger: { info: jest.fn(), warn: jest.fn(), error: jest.fn() },
}));

jest.mock('@/lib/check-auth', () => ({
  checkAuth: jest.fn(),
}));

(prisma.user.findUnique as jest.Mock).mockResolvedValue({
  id: 'user-1',
  showEmail: false,
  skills: [],
  certificates: [],
  feedbacksReceived: [],
  stacksTaken: [],
});

describe('PATCH /api/portfolio/me', () => {
  it('should update only provided fields', async () => {
    (checkAuth as jest.Mock).mockResolvedValue({
      authorized: true,
      session: {
        user: { id: 'user-1' },
      },
    });

    (prisma.user.update as jest.Mock).mockResolvedValue({
      id: 'user-1',
      showEmail: false,
    });

    const request = {
      json: async () => ({
        showEmail: false,
      }),
    } as unknown as NextRequest;

    // Usamos "!" (non-null assertion) porque neste teste garantimos
    // que checkAuth retorna authorized = true, então PATCH nunca retorna undefined.
    const response = (await PATCH(request))!;
    const body = await response.json();

    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: { showEmail: false },
    });

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
  });

  it('PATCH só com a visibilidade não apaga skills nem certificados (#1162)', async () => {
    jest.clearAllMocks();
    (checkAuth as jest.Mock).mockResolvedValue({
      authorized: true,
      session: { user: { id: 'user-1' } },
    });
    (prisma.user.update as jest.Mock).mockResolvedValue({ id: 'user-1' });

    const request = {
      json: async () => ({ portfolioPublic: false }),
    } as unknown as NextRequest;

    const response = (await PATCH(request))!;

    expect(response.status).toBe(200);
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: { portfolioPublic: false },
    });
    expect(prisma.userSkill.deleteMany).not.toHaveBeenCalled();
    expect(prisma.userCertificate.deleteMany).not.toHaveBeenCalled();
  });

  it('should replace skills when skills are provided', async () => {
    (checkAuth as jest.Mock).mockResolvedValue({
      authorized: true,
      session: {
        user: { id: 'user-1' },
      },
    });

    const request = {
      json: async () => ({
        skills: [{ skillId: 'skill-1' }, { skillId: 'skill-2' }],
      }),
    } as unknown as NextRequest;

    (prisma.user.update as jest.Mock).mockResolvedValue({
      id: 'user-1',
    });

    const response = (await PATCH(request))!;

    expect(prisma.userSkill.deleteMany).toHaveBeenCalledWith({
      where: { userId: 'user-1' },
    });

    expect(prisma.userSkill.createMany).toHaveBeenCalledWith({
      data: [
        { userId: 'user-1', skillId: 'skill-1' },
        { userId: 'user-1', skillId: 'skill-2' },
      ],
    });

    expect(response.status).toBe(200);
  });

  it('salva tudo numa transação e devolve erro se a criação falhar no meio', async () => {
    (checkAuth as jest.Mock).mockResolvedValue({
      authorized: true,
      session: { user: { id: 'user-1' } },
    });
    // Um `tx` separado prova que nada foi gravado fora da transação.
    const tx = {
      user: { update: jest.fn() },
      userSkill: {
        deleteMany: jest.fn(),
        createMany: jest.fn().mockRejectedValue(new Error('falhou')),
      },
      userCertificate: { deleteMany: jest.fn(), createMany: jest.fn() },
    };
    // Zera as chamadas dos testes anteriores, que gravaram direto no `prisma`.
    jest.clearAllMocks();
    (prisma.$transaction as jest.Mock).mockImplementationOnce(
      (callback: (client: typeof tx) => unknown) => callback(tx)
    );

    const request = {
      json: async () => ({
        showEmail: true,
        skills: [{ skillId: 'skill-1' }],
        certificates: [
          {
            title: 'React',
            issuer: 'Alura',
            url: 'https://exemplo.com/react',
            date: '01/2025',
          },
        ],
      }),
    } as unknown as NextRequest;

    const response = (await PATCH(request))!;

    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(tx.user.update).toHaveBeenCalled();
    expect(tx.userSkill.deleteMany).toHaveBeenCalled();
    // A falha interrompe a transação: os certificados nem são tocados.
    expect(tx.userCertificate.deleteMany).not.toHaveBeenCalled();
    expect(prisma.user.update).not.toHaveBeenCalled();
    expect(prisma.userSkill.deleteMany).not.toHaveBeenCalled();
    expect(response.status).toBe(500);
  });

  it('should accept bio with exactly 500 characters', async () => {
    jest.clearAllMocks();

    (checkAuth as jest.Mock).mockResolvedValue({
      authorized: true,
      session: { user: { id: 'user-1' } },
    });

    const bio = 'a'.repeat(500);

    const request = {
      json: async () => ({ bio }),
    } as unknown as NextRequest;

    const response = (await PATCH(request))!;

    expect(response.status).toBe(200);

    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: { bio },
    });
  });

  it('should reject bio with more than 500 characters', async () => {
    jest.clearAllMocks();

    (checkAuth as jest.Mock).mockResolvedValue({
      authorized: true,
      session: { user: { id: 'user-1' } },
    });

    const bio = 'a'.repeat(501);

    const request = {
      json: async () => ({ bio }),
    } as unknown as NextRequest;

    const response = (await PATCH(request))!;
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(prisma.user.update).not.toHaveBeenCalled();

    expect(body.errors.bio._errors).toContain('Máximo 500 caracteres');
  });

  it.each([
    ['github', { github: 'javascript:alert(1)' }],
    ['linkedin', { linkedin: 'ftp://linkedin.com/in/pessoa' }],
    [
      'link do certificado',
      {
        certificates: [
          {
            title: 'React',
            issuer: 'Alura',
            url: 'javascript:alert(1)',
            date: '03/2025',
          },
        ],
      },
    ],
  ])('recusa %s que não seja http ou https (#1150)', async (_, payload) => {
    jest.clearAllMocks();
    (checkAuth as jest.Mock).mockResolvedValue({
      authorized: true,
      session: { user: { id: 'user-1' } },
    });

    const request = {
      json: async () => payload,
    } as unknown as NextRequest;

    const response = (await PATCH(request))!;

    expect(response.status).toBe(400);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });
});
