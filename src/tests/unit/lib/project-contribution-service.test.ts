/**
 * @jest-environment node
 */

import { listMyContributions } from '@/lib/project-contribution.service';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: { project: { findMany: jest.fn() } },
}));

describe('listMyContributions (#1189)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('busca os projetos concluídos e em andamento em que a pessoa assumiu stack', async () => {
    (prisma.project.findMany as jest.Mock).mockResolvedValue([]);

    await listMyContributions('user-1');

    expect(prisma.project.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          status: { in: ['CONCLUIDO', 'EM_ANDAMENTO'] },
          stacksTaken: { some: { userId: 'user-1' } },
        },
      })
    );
    const { select, orderBy } = (prisma.project.findMany as jest.Mock).mock
      .calls[0][0];
    expect(select.contributions.where).toEqual({ userId: 'user-1' });
    // Concluídos primeiro: em andamento não tem `completedAt`.
    expect(orderBy[0]).toEqual({
      completedAt: { sort: 'desc', nulls: 'last' },
    });
  });

  it('devolve as skills para marcar e o que a pessoa já preencheu', async () => {
    (prisma.project.findMany as jest.Mock).mockResolvedValue([
      {
        id: 'p1',
        name: 'TryCatch',
        status: 'CONCLUIDO',
        skills: [
          { skill: { id: 'react', name: 'React' } },
          { skill: { id: 'css', name: 'CSS' } },
        ],
        contributions: [
          {
            text: 'Fiz o login.',
            updatedAt: new Date('2026-12-22T10:00:00Z'),
            skills: [{ skillId: 'react' }],
          },
        ],
      },
      {
        id: 'p2',
        name: 'Outro',
        status: 'CONCLUIDO',
        skills: [],
        contributions: [],
      },
    ]);

    const result = await listMyContributions('user-1');

    expect(result).toEqual([
      {
        projectId: 'p1',
        projectName: 'TryCatch',
        status: 'CONCLUIDO',
        availableSkills: [
          { id: 'css', name: 'CSS' },
          { id: 'react', name: 'React' },
        ],
        text: 'Fiz o login.',
        skillIds: ['react'],
        updatedAt: '2026-12-22T10:00:00.000Z',
      },
      {
        projectId: 'p2',
        projectName: 'Outro',
        status: 'CONCLUIDO',
        availableSkills: [],
        text: null,
        skillIds: [],
        updatedAt: null,
      },
    ]);
  });

  it('não devolve a marcação de skill que saiu do projeto', async () => {
    (prisma.project.findMany as jest.Mock).mockResolvedValue([
      {
        id: 'p1',
        name: 'TryCatch',
        status: 'CONCLUIDO',
        skills: [{ skill: { id: 'react', name: 'React' } }],
        contributions: [
          {
            text: null,
            updatedAt: new Date('2026-12-22T10:00:00Z'),
            skills: [{ skillId: 'react' }, { skillId: 'vue' }],
          },
        ],
      },
    ]);

    const [p1] = await listMyContributions('user-1');

    expect(p1.skillIds).toEqual(['react']);
  });

  it('devolve o projeto em andamento sem skills para marcar e sem nada preenchido (#1194)', async () => {
    (prisma.project.findMany as jest.Mock).mockResolvedValue([
      {
        id: 'p3',
        name: 'Em produção',
        status: 'EM_ANDAMENTO',
        skills: [{ skill: { id: 'react', name: 'React' } }],
        contributions: [],
      },
    ]);

    const result = await listMyContributions('user-1');

    expect(result).toEqual([
      {
        projectId: 'p3',
        projectName: 'Em produção',
        status: 'EM_ANDAMENTO',
        availableSkills: [],
        text: null,
        skillIds: [],
        updatedAt: null,
      },
    ]);
  });

  it('põe os concluídos antes dos em andamento, mesmo sem data de conclusão', async () => {
    (prisma.project.findMany as jest.Mock).mockResolvedValue([
      {
        id: 'andamento',
        name: 'Em produção',
        status: 'EM_ANDAMENTO',
        skills: [],
        contributions: [],
      },
      {
        id: 'antigo',
        name: 'Concluído antigo',
        status: 'CONCLUIDO',
        skills: [],
        contributions: [],
      },
    ]);

    const result = await listMyContributions('user-1');

    expect(result.map((p) => p.projectId)).toEqual(['antigo', 'andamento']);
  });
});
