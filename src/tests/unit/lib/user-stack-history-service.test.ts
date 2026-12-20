/**
 * @jest-environment node
 */

import { prisma } from '@/lib/prisma';
import { getUserStackHistory } from '@/lib/user-stack-history.service';

jest.mock('@/lib/prisma', () => ({
  prisma: { stackTaken: { findMany: jest.fn() } },
}));

const findMany = prisma.stackTaken.findMany as jest.Mock;

const taken = (projectId: string, stackId: string, name: string) => ({
  projectId,
  stackId,
  stack: { name },
});

describe('getUserStackHistory (#1153)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    findMany.mockResolvedValue([]);
  });

  it('busca só as stacks da própria pessoa em projetos em andamento ou concluídos', async () => {
    await getUserStackHistory('luana');

    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          userId: 'luana',
          project: { status: { in: ['EM_ANDAMENTO', 'CONCLUIDO'] } },
        },
      })
    );
  });

  it('conta projetos por stack, do maior para o menor, e o total de projetos', async () => {
    findMany.mockResolvedValue([
      taken('p1', 'front', 'Frontend'),
      taken('p2', 'front', 'Frontend'),
      taken('p3', 'front', 'Frontend'),
      taken('p4', 'full', 'Fullstack'),
      taken('p5', 'mentor', 'Mentoria Frontend'),
    ]);

    await expect(getUserStackHistory('luana')).resolves.toEqual({
      stacks: [
        { stackId: 'front', stackName: 'Frontend', projects: 3 },
        { stackId: 'full', stackName: 'Fullstack', projects: 1 },
        { stackId: 'mentor', stackName: 'Mentoria Frontend', projects: 1 },
      ],
      totalProjects: 5,
    });
  });

  it('duas stacks no mesmo projeto contam para cada stack, e o projeto uma vez no total', async () => {
    findMany.mockResolvedValue([
      taken('p1', 'front', 'Frontend'),
      taken('p1', 'back', 'Backend'),
    ]);

    const history = await getUserStackHistory('luana');

    expect(history.stacks).toEqual([
      { stackId: 'back', stackName: 'Backend', projects: 1 },
      { stackId: 'front', stackName: 'Frontend', projects: 1 },
    ]);
    expect(history.totalProjects).toBe(1);
  });

  it('empate fica em ordem alfabética', async () => {
    findMany.mockResolvedValue([
      taken('p1', 'ux', 'UX/UI'),
      taken('p2', 'back', 'Backend'),
      taken('p3', 'qa', 'QA'),
    ]);

    const { stacks } = await getUserStackHistory('luana');

    expect(stacks.map((s) => s.stackName)).toEqual(['Backend', 'QA', 'UX/UI']);
  });

  it('sem projetos, devolve lista vazia e total zero', async () => {
    await expect(getUserStackHistory('luana')).resolves.toEqual({
      stacks: [],
      totalProjects: 0,
    });
  });
});
