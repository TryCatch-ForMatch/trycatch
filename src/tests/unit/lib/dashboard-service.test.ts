/**
 * @jest-environment node
 */

import { getDashboardSummary, getUserProjects } from '@/lib/dashboard.service';
import { getRecognizedBehaviors } from '@/lib/feedback-corroborations.service';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    project: {
      findMany: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
    },
  },
}));

jest.mock('@/lib/feedback-corroborations.service', () => ({
  getRecognizedBehaviors: jest.fn(),
}));

const userId = 'user-1';

const mockProject = (overrides = {}) => ({
  id: 'project-1',
  name: 'Projeto',
  description: 'Descrição',
  deadline: new Date('2026-12-31T00:00:00.000Z'),
  status: 'EM_ANDAMENTO',
  ownerId: userId,
  github: null,
  siteUrl: null,
  completedAt: null,
  skills: [{ skill: { id: 'skill-1', name: 'React', iconUrl: null } }],
  stacksTaken: [],
  _count: { stacks: 3, stacksTaken: 2 },
  ...overrides,
});

describe('getUserProjects', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('busca os projetos criados ou assumidos pela pessoa', async () => {
    (prisma.project.findMany as jest.Mock).mockResolvedValue([]);

    await getUserProjects(userId);

    expect(prisma.project.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          OR: [{ ownerId: userId }, { stacksTaken: { some: { userId } } }],
        },
      })
    );
  });

  it('separa os projetos criados dos assumidos', async () => {
    (prisma.project.findMany as jest.Mock).mockResolvedValue([
      mockProject({ id: 'created' }),
      mockProject({ id: 'joined', ownerId: 'other-user' }),
    ]);

    const result = await getUserProjects(userId);

    expect(result.createdProjects.map((p) => p.id)).toEqual(['created']);
    expect(result.joinedProjects.map((p) => p.id)).toEqual(['joined']);
  });

  it('formata o projeto no padrão de resumo', async () => {
    (prisma.project.findMany as jest.Mock).mockResolvedValue([mockProject()]);

    const result = await getUserProjects(userId);

    expect(result.createdProjects[0]).toEqual({
      id: 'project-1',
      name: 'Projeto',
      description: 'Descrição',
      deadline: '2026-12-31T00:00:00.000Z',
      status: 'EM_ANDAMENTO',
      skills: [{ id: 'skill-1', name: 'React', iconUrl: null }],
      stacksFilled: 2,
      stacksTotal: 3,
      github: null,
      siteUrl: null,
      completedAt: null,
      myStacks: [],
    });
  });

  it('busca só as stacks assumidas pela própria pessoa (#1151)', async () => {
    (prisma.project.findMany as jest.Mock).mockResolvedValue([]);

    await getUserProjects(userId);

    expect(prisma.project.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        select: expect.objectContaining({
          github: true,
          siteUrl: true,
          completedAt: true,
          stacksTaken: {
            where: { userId },
            select: { stack: { select: { name: true } } },
          },
        }),
      })
    );
  });

  it('lista as stacks assumidas sem repetir (#1151)', async () => {
    (prisma.project.findMany as jest.Mock).mockResolvedValue([
      mockProject({
        ownerId: 'other-user',
        stacksTaken: [
          { stack: { name: 'Front-end' } },
          { stack: { name: 'Back-end' } },
          { stack: { name: 'Front-end' } },
        ],
      }),
    ]);

    const result = await getUserProjects(userId);

    expect(result.joinedProjects[0].myStacks).toEqual([
      'Front-end',
      'Back-end',
    ]);
  });

  it('devolve os links e a data de conclusão em ISO (#1151)', async () => {
    (prisma.project.findMany as jest.Mock).mockResolvedValue([
      mockProject({
        status: 'CONCLUIDO',
        github: 'https://github.com/org/projeto',
        siteUrl: 'https://projeto.dev',
        completedAt: new Date('2026-11-30T12:00:00.000Z'),
      }),
    ]);

    const result = await getUserProjects(userId);

    expect(result.createdProjects[0]).toEqual(
      expect.objectContaining({
        github: 'https://github.com/org/projeto',
        siteUrl: 'https://projeto.dev',
        completedAt: '2026-11-30T12:00:00.000Z',
      })
    );
  });

  it('não expõe o dono do projeto', async () => {
    (prisma.project.findMany as jest.Mock).mockResolvedValue([mockProject()]);

    const result = await getUserProjects(userId);

    expect(result.createdProjects[0]).not.toHaveProperty('ownerId');
  });
});

describe('getDashboardSummary (#631)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getRecognizedBehaviors as jest.Mock).mockResolvedValue({
      count: 5,
      projects: 2,
    });
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      portfolioPublic: true,
    });
  });

  it('conta os projetos em andamento e os concluídos da própria pessoa', async () => {
    (prisma.project.findMany as jest.Mock).mockResolvedValue([
      { status: 'EM_ANDAMENTO' },
      { status: 'EM_ANDAMENTO' },
      { status: 'CONCLUIDO' },
      { status: 'BUSCANDO' },
    ]);

    const summary = await getDashboardSummary(userId);

    expect(summary).toEqual({
      projectsInProgress: 2,
      projectsCompleted: 1,
      behaviors: { count: 5, projects: 2 },
      portfolioPublic: true,
    });
    expect(prisma.project.findMany).toHaveBeenCalledWith({
      where: {
        OR: [{ ownerId: userId }, { stacksTaken: { some: { userId } } }],
      },
      select: { status: true },
    });
    expect(getRecognizedBehaviors).toHaveBeenCalledWith(userId);
    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { id: userId },
      select: { portfolioPublic: true },
    });
  });

  it('com o portfólio privado, devolve portfolioPublic falso', async () => {
    (prisma.project.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      portfolioPublic: false,
    });

    const summary = await getDashboardSummary(userId);

    expect(summary.portfolioPublic).toBe(false);
    expect(summary.projectsInProgress).toBe(0);
    expect(summary.projectsCompleted).toBe(0);
  });
});
