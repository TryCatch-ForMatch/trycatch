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

function patch(body: unknown) {
  return PATCH({ json: async () => body } as unknown as NextRequest);
}

function expectSaved(data: Record<string, unknown>) {
  expect(prisma.user.update).toHaveBeenCalledWith({
    where: { id: 'user-1' },
    data,
  });
}

describe('Oportunidades profissionais em /api/portfolio/me (#1186)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (checkAuth as jest.Mock).mockResolvedValue({
      authorized: true,
      session: { user: { id: 'user-1' } },
    });
    (prisma.user.update as jest.Mock).mockResolvedValue({ id: 'user-1' });
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: 'user-1',
      openToWork: true,
      seekingLevels: ['JUNIOR'],
      workModes: ['REMOTO'],
      location: 'Brasil',
      skills: [],
      certificates: [],
      stacksTaken: [],
    });
  });

  it('grava os quatro campos', async () => {
    const response = await patch({
      openToWork: true,
      seekingLevels: ['ESTAGIO', 'JUNIOR'],
      workModes: ['REMOTO', 'HIBRIDO'],
      location: '  Recife, PE  ',
    });

    expect(response?.status).toBe(200);
    expectSaved({
      openToWork: true,
      seekingLevels: ['ESTAGIO', 'JUNIOR'],
      workModes: ['REMOTO', 'HIBRIDO'],
      location: 'Recife, PE',
    });
  });

  it('desliga a disponibilidade', async () => {
    const response = await patch({ openToWork: false });

    expect(response?.status).toBe(200);
    expectSaved({ openToWork: false });
  });

  it('lista vazia apaga a escolha', async () => {
    const response = await patch({ seekingLevels: [], workModes: [] });

    expect(response?.status).toBe(200);
    expectSaved({ seekingLevels: [], workModes: [] });
  });

  it('opção repetida conta uma vez', async () => {
    const response = await patch({
      seekingLevels: ['JUNIOR', 'JUNIOR'],
      workModes: ['REMOTO', 'REMOTO', 'PRESENCIAL'],
    });

    expect(response?.status).toBe(200);
    expectSaved({
      seekingLevels: ['JUNIOR'],
      workModes: ['REMOTO', 'PRESENCIAL'],
    });
  });

  it.each([
    ['nível de vaga desconhecido', { seekingLevels: ['SENIOR'] }],
    ['formato de trabalho desconhecido', { workModes: ['NOMADE'] }],
    ['nível de vaga fora de lista', { seekingLevels: 'JUNIOR' }],
    ['disponibilidade que não é sim ou não', { openToWork: 'sim' }],
    ['localização que não é texto', { location: 42 }],
    ['localização com mais de 60 caracteres', { location: 'a'.repeat(61) }],
    ['localização em mais de uma linha', { location: 'Recife\nPE' }],
  ])('recusa %s', async (_, body) => {
    const response = await patch(body);

    expect(response?.status).toBe(400);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('aceita localização com exatamente 60 caracteres', async () => {
    const response = await patch({ location: 'a'.repeat(60) });

    expect(response?.status).toBe(200);
    expectSaved({ location: 'a'.repeat(60) });
  });

  it.each([
    ['vazia', ''],
    ['só com espaços', '   '],
  ])('localização %s apaga a localização', async (_, location) => {
    const response = await patch({ location });

    expect(response?.status).toBe(200);
    expectSaved({ location: null });
  });

  it('sem os campos, não mexe nas oportunidades', async () => {
    const response = await patch({ bio: 'Nova bio' });

    expect(response?.status).toBe(200);
    expectSaved({ bio: 'Nova bio' });
  });

  it('GET devolve os quatro campos', async () => {
    const response = await GET();
    const body = await response?.json();

    expect(response?.status).toBe(200);
    expect(body).toMatchObject({
      openToWork: true,
      seekingLevels: ['JUNIOR'],
      workModes: ['REMOTO'],
      location: 'Brasil',
    });
    expect(
      (prisma.user.findUnique as jest.Mock).mock.calls[0][0].select
    ).toMatchObject({
      openToWork: true,
      seekingLevels: true,
      workModes: true,
      location: true,
    });
  });
});
