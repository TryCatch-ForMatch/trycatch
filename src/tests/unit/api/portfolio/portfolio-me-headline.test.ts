/**
 * @jest-environment node
 */

import { GET, PATCH } from '@/app/api/portfolio/me/route';
import { prisma } from '@/lib/prisma';
import { checkAuth } from '@/lib/check-auth';
import { NextRequest } from 'next/server';

jest.mock('@/lib/prisma', () => {
  const prisma = {
    user: { update: jest.fn(), findUnique: jest.fn() },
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

// As contribuições têm testes próprios (#1189).
jest.mock('@/lib/project-contribution.service', () => ({
  listMyContributions: jest.fn().mockResolvedValue([]),
}));

function patch(body: unknown) {
  return PATCH({ json: async () => body } as unknown as NextRequest);
}

describe('Título profissional em /api/portfolio/me (#1185)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (checkAuth as jest.Mock).mockResolvedValue({
      authorized: true,
      session: { user: { id: 'user-1' } },
    });
    (prisma.user.update as jest.Mock).mockResolvedValue({ id: 'user-1' });
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: 'user-1',
      headline: 'Desenvolvedora Frontend',
      skills: [],
      certificates: [],
      stacksTaken: [],
    });
  });

  it('grava o título sem os espaços das pontas', async () => {
    const response = await patch({
      headline: '  Desenvolvedora Frontend · React, Next.js & TypeScript  ',
    });

    expect(response?.status).toBe(200);
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: {
        headline: 'Desenvolvedora Frontend · React, Next.js & TypeScript',
      },
    });
  });

  it('aceita exatamente 80 caracteres', async () => {
    const response = await patch({ headline: 'a'.repeat(80) });

    expect(response?.status).toBe(200);
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: { headline: 'a'.repeat(80) },
    });
  });

  it('recusa mais de 80 caracteres', async () => {
    const response = await patch({ headline: 'a'.repeat(81) });

    expect(response?.status).toBe(400);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('conta o limite depois de tirar os espaços das pontas', async () => {
    const response = await patch({ headline: ` ${'a'.repeat(80)} ` });

    expect(response?.status).toBe(200);
  });

  it.each([
    ['quebra de linha', 'Desenvolvedora\nFrontend'],
    ['tabulação', 'Desenvolvedora\tFrontend'],
    ['separador de linha (U+2028)', 'Desenvolvedora\u2028Frontend'],
    ['separador de parágrafo (U+2029)', 'Desenvolvedora\u2029Frontend'],
    ['próxima linha (U+0085)', 'Desenvolvedora\u0085Frontend'],
  ])('recusa %s: o título é uma linha só', async (_, headline) => {
    const response = await patch({ headline });

    expect(response?.status).toBe(400);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it.each([
    ['vazio', ''],
    ['só com espaços', '   '],
  ])('título %s apaga o título', async (_, headline) => {
    const response = await patch({ headline });

    expect(response?.status).toBe(200);
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: { headline: null },
    });
  });

  it('aceita emoji composto, que usa caractere de formatação', async () => {
    const response = await patch({ headline: '👩‍💻 Desenvolvedora Frontend' });

    expect(response?.status).toBe(200);
  });

  it('sem o campo, não mexe no título', async () => {
    const response = await patch({ bio: 'Nova bio' });

    expect(response?.status).toBe(200);
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: { bio: 'Nova bio' },
    });
  });

  it('recusa título que não é texto', async () => {
    const response = await patch({ headline: 42 });

    expect(response?.status).toBe(400);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('GET devolve o título', async () => {
    const response = await GET();
    const body = await response?.json();

    expect(response?.status).toBe(200);
    expect(body.headline).toBe('Desenvolvedora Frontend');
    expect(
      (prisma.user.findUnique as jest.Mock).mock.calls[0][0].select.headline
    ).toBe(true);
  });
});
