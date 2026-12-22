/**
 * @jest-environment node
 */

import {
  DELETE,
  PUT,
} from '@/app/api/portfolio/me/contributions/[projectId]/route';
import { prisma } from '@/lib/prisma';
import { checkAuth } from '@/lib/check-auth';
import { logger } from '@/lib/logger';
import { NextRequest } from 'next/server';

jest.mock('@/lib/prisma', () => {
  const prisma = {
    project: { findUnique: jest.fn(), findMany: jest.fn() },
    projectContribution: { upsert: jest.fn(), deleteMany: jest.fn() },
    projectContributionSkill: { deleteMany: jest.fn(), createMany: jest.fn() },
    $transaction: jest.fn(),
  };
  prisma.$transaction.mockImplementation(
    (callback: (tx: typeof prisma) => unknown) => callback(prisma)
  );
  return { prisma };
});

jest.mock('@/lib/check-auth', () => ({ checkAuth: jest.fn() }));

jest.mock('@/lib/logger', () => ({
  logger: { info: jest.fn(), warn: jest.fn(), error: jest.fn() },
}));

const params = (projectId = 'project-1') => ({
  params: Promise.resolve({ projectId }),
});

function put(body: unknown, projectId = 'project-1') {
  return PUT(
    { json: async () => body } as unknown as NextRequest,
    params(projectId)
  );
}

function remove(projectId = 'project-1') {
  return DELETE({} as NextRequest, params(projectId));
}

const concludedProject = (overrides = {}) => ({
  status: 'CONCLUIDO',
  stacksTaken: [{ id: 'st-1' }],
  skills: [{ skillId: 'react' }, { skillId: 'node' }],
  ...overrides,
});

const UPDATED_AT = new Date('2026-12-22T10:00:00Z');

describe('/api/portfolio/me/contributions/[projectId] (#1189)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (checkAuth as jest.Mock).mockResolvedValue({
      authorized: true,
      session: { user: { id: 'user-1' } },
    });
    (prisma.project.findUnique as jest.Mock).mockResolvedValue(
      concludedProject()
    );
    (prisma.projectContribution.upsert as jest.Mock).mockResolvedValue({
      id: 'contribution-1',
      updatedAt: UPDATED_AT,
    });
  });

  describe('PUT', () => {
    it('grava o texto e as skills da pessoa no projeto concluído', async () => {
      const response = await put({
        text: '  Fiz o login e a tela de projetos.  ',
        skillIds: ['react', 'node'],
      });
      const body = await response?.json();

      expect(response?.status).toBe(200);
      expect(prisma.project.findUnique).toHaveBeenCalledWith({
        where: { id: 'project-1' },
        select: {
          status: true,
          stacksTaken: {
            where: { userId: 'user-1' },
            select: { id: true },
            take: 1,
          },
          skills: { select: { skillId: true } },
        },
      });
      expect(prisma.projectContribution.upsert).toHaveBeenCalledWith({
        where: {
          userId_projectId: { userId: 'user-1', projectId: 'project-1' },
        },
        create: {
          userId: 'user-1',
          projectId: 'project-1',
          text: 'Fiz o login e a tela de projetos.',
        },
        update: { text: 'Fiz o login e a tela de projetos.' },
        select: { id: true, updatedAt: true },
      });
      expect(prisma.projectContributionSkill.deleteMany).toHaveBeenCalledWith({
        where: { contributionId: 'contribution-1' },
      });
      expect(prisma.projectContributionSkill.createMany).toHaveBeenCalledWith({
        data: [
          { contributionId: 'contribution-1', skillId: 'react' },
          { contributionId: 'contribution-1', skillId: 'node' },
        ],
      });
      expect(body.data).toEqual({
        projectId: 'project-1',
        text: 'Fiz o login e a tela de projetos.',
        skillIds: ['react', 'node'],
        updatedAt: '2026-12-22T10:00:00.000Z',
      });
    });

    it('aceita só skills, sem texto', async () => {
      const response = await put({ text: '', skillIds: ['react'] });

      expect(response?.status).toBe(200);
      expect(prisma.projectContribution.upsert).toHaveBeenCalledWith(
        expect.objectContaining({ update: { text: null } })
      );
    });

    it('aceita só texto, sem skills, e desmarca as anteriores', async () => {
      const response = await put({ text: 'Cuidei do deploy.', skillIds: [] });

      expect(response?.status).toBe(200);
      expect(prisma.projectContributionSkill.deleteMany).toHaveBeenCalled();
      expect(prisma.projectContributionSkill.createMany).not.toHaveBeenCalled();
    });

    it('skill repetida conta uma vez', async () => {
      await put({ text: '', skillIds: ['react', 'react'] });

      expect(prisma.projectContributionSkill.createMany).toHaveBeenCalledWith({
        data: [{ contributionId: 'contribution-1', skillId: 'react' }],
      });
    });

    it('sem texto e sem skills, apaga a contribuição', async () => {
      const response = await put({ text: '   ', skillIds: [] });
      const body = await response?.json();

      expect(response?.status).toBe(200);
      expect(prisma.projectContribution.deleteMany).toHaveBeenCalledWith({
        where: { userId: 'user-1', projectId: 'project-1' },
      });
      expect(prisma.projectContribution.upsert).not.toHaveBeenCalled();
      expect(body.data).toBeNull();
    });

    it('projeto inexistente responde 404', async () => {
      (prisma.project.findUnique as jest.Mock).mockResolvedValue(null);

      const response = await put({ text: 'x', skillIds: [] });

      expect(response?.status).toBe(404);
    });

    it('quem não assumiu stack no projeto recebe 403', async () => {
      (prisma.project.findUnique as jest.Mock).mockResolvedValue(
        concludedProject({ stacksTaken: [] })
      );

      const response = await put({ text: 'x', skillIds: [] });

      expect(response?.status).toBe(403);
      expect(prisma.projectContribution.upsert).not.toHaveBeenCalled();
    });

    it.each(['BUSCANDO', 'EM_ANDAMENTO'])(
      'projeto %s ainda não aceita contribuição (409)',
      async (status) => {
        (prisma.project.findUnique as jest.Mock).mockResolvedValue(
          concludedProject({ status })
        );

        const response = await put({ text: 'x', skillIds: [] });
        const body = await response?.json();

        expect(response?.status).toBe(409);
        expect(body.message).toMatch(/quando o projeto for concluído/);
        expect(prisma.projectContribution.upsert).not.toHaveBeenCalled();
      }
    );

    it('skill que não é do projeto responde 400', async () => {
      const response = await put({ text: 'x', skillIds: ['react', 'figma'] });

      expect(response?.status).toBe(400);
      expect(prisma.projectContribution.upsert).not.toHaveBeenCalled();
    });

    it.each([
      [
        'texto com mais de 400 caracteres',
        { text: 'a'.repeat(401), skillIds: [] },
      ],
      ['texto com caractere de controle', { text: 'a\u0000b', skillIds: [] }],
      ['sem a lista de skills', { text: 'x' }],
      ['texto que não é texto', { text: 42, skillIds: [] }],
      [
        'mais de 50 skills diferentes',
        { text: 'x', skillIds: Array.from({ length: 51 }, (_, i) => `s${i}`) },
      ],
    ])('recusa %s', async (_, body) => {
      const response = await put(body);

      expect(response?.status).toBe(400);
      expect(prisma.project.findUnique).not.toHaveBeenCalled();
    });

    it('aceita exatamente 400 caracteres e quebra de linha', async () => {
      const text = `${'a'.repeat(200)}\n${'b'.repeat(199)}`;

      const response = await put({ text, skillIds: [] });

      expect(response?.status).toBe(200);
    });

    it('quebra de linha do Windows conta um caractere e é salva como \\n', async () => {
      const text = `${'a'.repeat(199)}\r\n${'b'.repeat(200)}`;

      const response = await put({ text, skillIds: [] });

      expect(response?.status).toBe(200);
      expect(prisma.projectContribution.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          update: { text: `${'a'.repeat(199)}\n${'b'.repeat(200)}` },
        })
      );
    });

    it('skill repetida conta uma vez no limite de 50', async () => {
      const response = await put({
        text: 'x',
        skillIds: Array.from({ length: 51 }, () => 'react'),
      });

      expect(response?.status).toBe(200);
      expect(prisma.projectContributionSkill.createMany).toHaveBeenCalledWith({
        data: [{ contributionId: expect.any(String), skillId: 'react' }],
      });
    });

    it('o texto nunca vai para o log', async () => {
      await put({ text: 'Texto pessoal da contribuição', skillIds: [] });

      expect(
        JSON.stringify((logger.info as jest.Mock).mock.calls)
      ).not.toContain('Texto pessoal');
    });

    it('sem sessão, devolve a resposta do checkAuth', async () => {
      const unauthorized = { status: 401 };
      (checkAuth as jest.Mock).mockResolvedValue({
        authorized: false,
        response: unauthorized,
      });

      expect(await put({ text: 'x', skillIds: [] })).toBe(unauthorized);
    });
  });

  describe('DELETE', () => {
    it('apaga a contribuição da pessoa', async () => {
      const response = await remove();

      expect(response?.status).toBe(200);
      expect(prisma.projectContribution.deleteMany).toHaveBeenCalledWith({
        where: { userId: 'user-1', projectId: 'project-1' },
      });
    });

    it('apaga mesmo sem ser mais membro do projeto', async () => {
      // A stack pode ter sido removida depois de a pessoa escrever: o que é
      // dela continua podendo ser apagado.
      const response = await remove();

      expect(response?.status).toBe(200);
      expect(prisma.project.findUnique).not.toHaveBeenCalled();
      expect(prisma.projectContribution.deleteMany).toHaveBeenCalledWith({
        where: { userId: 'user-1', projectId: 'project-1' },
      });
    });
  });
});
