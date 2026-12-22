/**
 * @jest-environment node
 */

import { Prisma } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';
import { PATCH } from '@/app/api/portfolio/me/route';
import { MESSAGES } from '@/constants/messages';
import { checkAuth } from '@/lib/check-auth';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => {
  const prisma = {
    user: { update: jest.fn() },
    userSkill: { deleteMany: jest.fn(), createMany: jest.fn() },
    userCertificate: { deleteMany: jest.fn(), createMany: jest.fn() },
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

function patch(body: unknown) {
  return PATCH({ json: async () => body } as unknown as NextRequest);
}

function uniqueConstraintError() {
  return new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
    code: 'P2002',
    clientVersion: 'test',
  });
}

describe('Nome de usuário em PATCH /api/portfolio/me (#618)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (checkAuth as jest.Mock).mockResolvedValue({
      authorized: true,
      session: { user: { id: 'user-1' } },
    });
    (prisma.user.update as jest.Mock).mockResolvedValue({ id: 'user-1' });
    (prisma.userSkill.createMany as jest.Mock).mockResolvedValue({ count: 0 });
  });

  it('grava o nome novo só na conta de quem está logado', async () => {
    const response = await patch({ userName: ' ana-paula ', id: 'user-2' });

    expect(response?.status).toBe(200);
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: { userName: 'ana-paula' },
    });
  });

  it('responde 409 quando o nome já está em uso, sem mexer nas skills', async () => {
    (prisma.user.update as jest.Mock).mockRejectedValue(
      uniqueConstraintError()
    );

    const response = await patch({ userName: 'ana', skills: ['s1'] });

    expect(response?.status).toBe(409);
    expect(await response?.json()).toMatchObject({
      success: false,
      message: MESSAGES.USER.USERNAME_TAKEN,
    });
    expect(prisma.userSkill.deleteMany).not.toHaveBeenCalled();
  });

  it('não confunde outro conflito da transação com nome em uso', async () => {
    (prisma.userSkill.createMany as jest.Mock).mockRejectedValue(
      uniqueConstraintError()
    );

    const response = await patch({ userName: 'ana', skills: ['s1', 's1'] });

    expect(response?.status).toBe(500);
  });

  it.each([
    ['vazio', ''],
    ['nulo', null],
    ['com maiúscula', 'Ana'],
    ['com barra', 'ana/paula'],
    ['longo demais', 'a'.repeat(31)],
    ['reservado', 'summary'],
  ])('recusa nome %s', async (_, userName) => {
    const response = await patch({ userName });

    expect(response?.status).toBe(400);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('não grava nada sem sessão', async () => {
    (checkAuth as jest.Mock).mockResolvedValue({
      authorized: false,
      response: NextResponse.json({}, { status: 401 }),
    });

    const response = await patch({ userName: 'ana' });

    expect(response?.status).toBe(401);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });
});
