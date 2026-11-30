/**
 * @jest-environment node
 */

import { getUserProjects } from '@/lib/dashboard.service';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    project: {
      findMany: jest.fn(),
    },
  },
}));

const userId = 'user-1';

const mockProject = (overrides = {}) => ({
  id: 'project-1',
  name: 'Projeto',
  description: 'Descrição',
  deadline: new Date('2026-12-31T00:00:00.000Z'),
  status: 'EM_ANDAMENTO',
  ownerId: userId,
  skills: [{ skill: { id: 'skill-1', name: 'React', iconUrl: null } }],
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
    });
  });

  it('não expõe o dono do projeto', async () => {
    (prisma.project.findMany as jest.Mock).mockResolvedValue([mockProject()]);

    const result = await getUserProjects(userId);

    expect(result.createdProjects[0]).not.toHaveProperty('ownerId');
  });
});
