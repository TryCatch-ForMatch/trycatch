/**
 * @jest-environment node
 */

import { getOpenVacancies } from '@/lib/open-vacancies.service';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    projectStack: {
      findMany: jest.fn(),
      count: jest.fn(),
    },
  },
}));

const findMany = prisma.projectStack.findMany as jest.Mock;
const count = prisma.projectStack.count as jest.Mock;

const vacancy = (id: string, project: string) => ({
  id,
  stackId: `stack-${id}`,
  stack: { name: 'Backend Node.js' },
  project: {
    id: project,
    name: 'App Controle de Feira',
    description: 'Estoque e vendas para feirantes',
    deadline: new Date('2027-01-31T00:00:00.000Z'),
  },
});

describe('getOpenVacancies (#1152)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    findMany.mockResolvedValue([]);
    count.mockResolvedValue(0);
  });

  it('busca só vagas sem ninguém, fora de projeto concluído, da própria pessoa ou em que ela já está', async () => {
    await getOpenVacancies('luana');

    const expectedWhere = {
      StackTaken: { none: {} },
      project: {
        status: { not: 'CONCLUIDO' },
        ownerId: { not: 'luana' },
        stacksTaken: { none: { userId: 'luana' } },
      },
    };
    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: expectedWhere })
    );
    expect(count).toHaveBeenCalledWith({ where: expectedWhere });
  });

  it('traz até 3 vagas, dos projetos mais recentes primeiro', async () => {
    await getOpenVacancies('luana');

    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        take: 3,
        orderBy: [{ project: { createdAt: 'desc' } }, { createdAt: 'asc' }],
      })
    );
  });

  it('aceita outro limite', async () => {
    await getOpenVacancies('luana', 5);

    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({ take: 5 }));
  });

  it('devolve o que a tela precisa para assumir a vaga e o total', async () => {
    findMany.mockResolvedValue([vacancy('ps-1', 'p1')]);
    count.mockResolvedValue(7);

    await expect(getOpenVacancies('luana')).resolves.toEqual({
      items: [
        {
          projectStackId: 'ps-1',
          stackId: 'stack-ps-1',
          stackName: 'Backend Node.js',
          projectId: 'p1',
          projectName: 'App Controle de Feira',
          projectDescription: 'Estoque e vendas para feirantes',
          deadline: '2027-01-31T00:00:00.000Z',
        },
      ],
      total: 7,
    });
  });

  it('sem vagas, devolve lista vazia e total zero', async () => {
    await expect(getOpenVacancies('luana')).resolves.toEqual({
      items: [],
      total: 0,
    });
  });
});
