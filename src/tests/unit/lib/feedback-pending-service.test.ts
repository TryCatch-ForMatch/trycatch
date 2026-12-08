/**
 * @jest-environment node
 */

import { ProjectStatus } from '@prisma/client';
import { getPendingFeedback } from '@/lib/feedback-pending.service';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    stackTaken: { findMany: jest.fn() },
    feedback: { findMany: jest.fn() },
  },
}));

const findStacks = prisma.stackTaken.findMany as jest.Mock;
const findFeedbacks = prisma.feedback.findMany as jest.Mock;

const NOW = new Date('2026-12-10T12:00:00.000Z');
const ME = 'me';

const project = (
  id: string,
  completedAt: Date | null,
  name = `Projeto ${id}`
) => ({
  project: { id, name, completedAt },
});

const teammate = (projectId: string, id: string, stack: string) => ({
  projectId,
  stack: { name: stack },
  user: { id, name: `Pessoa ${id}`, avatar: null },
});

function mockMyProjects(rows: ReturnType<typeof project>[]) {
  findStacks.mockResolvedValueOnce(rows);
}

function mockTeammates(rows: ReturnType<typeof teammate>[]) {
  findStacks.mockResolvedValueOnce(rows);
}

beforeEach(() => {
  jest.clearAllMocks();
  findFeedbacks.mockResolvedValue([]);
});

describe('getPendingFeedback', () => {
  it('busca só projetos concluídos da pessoa dentro da janela', async () => {
    mockMyProjects([]);

    await getPendingFeedback(ME, { now: NOW });

    expect(findStacks).toHaveBeenCalledWith({
      where: {
        userId: ME,
        project: {
          status: ProjectStatus.CONCLUIDO,
          completedAt: {
            gte: new Date('2026-11-26T12:00:00.000Z'),
            lte: NOW,
          },
        },
      },
      select: {
        project: { select: { id: true, name: true, completedAt: true } },
      },
    });
  });

  it('não consulta colegas nem avaliações quando não há projeto na janela', async () => {
    mockMyProjects([]);

    await expect(getPendingFeedback(ME, { now: NOW })).resolves.toEqual([]);
    expect(findStacks).toHaveBeenCalledTimes(1);
    expect(findFeedbacks).not.toHaveBeenCalled();
  });

  it('lista os colegas não avaliados, com as stacks e a data de fechamento', async () => {
    mockMyProjects([project('p1', new Date('2026-12-01T12:00:00.000Z'))]);
    mockTeammates([
      teammate('p1', 'ana', 'Front-end'),
      teammate('p1', 'bia', 'Back-end'),
      teammate('p1', 'ana', 'UX'),
    ]);

    const [result] = await getPendingFeedback(ME, { now: NOW });

    expect(result).toEqual({
      projectId: 'p1',
      projectName: 'Projeto p1',
      windowClosesAt: new Date('2026-12-15T12:00:00.000Z'),
      teammatesCount: 2,
      givenCount: 0,
      requiredToRelease: 2,
      remainingToRelease: 2,
      pending: [
        {
          id: 'ana',
          name: 'Pessoa ana',
          avatar: null,
          stacks: ['Front-end', 'UX'],
        },
        { id: 'bia', name: 'Pessoa bia', avatar: null, stacks: ['Back-end'] },
      ],
    });
  });

  it('não lista a própria pessoa e consulta só os colegas', async () => {
    mockMyProjects([project('p1', new Date('2026-12-01T12:00:00.000Z'))]);
    mockTeammates([teammate('p1', 'ana', 'Front-end')]);

    await getPendingFeedback(ME, { now: NOW });

    expect(findStacks).toHaveBeenLastCalledWith(
      expect.objectContaining({
        where: { projectId: { in: ['p1'] }, userId: { not: ME } },
      })
    );
  });

  it('devolve só os campos necessários dos colegas', async () => {
    mockMyProjects([project('p1', new Date('2026-12-01T12:00:00.000Z'))]);
    mockTeammates([]);

    await getPendingFeedback(ME, { now: NOW });

    const { select } = findStacks.mock.calls[1][0];
    expect(select.user).toEqual({
      select: { id: true, name: true, avatar: true },
    });
  });

  it('tira da lista quem a pessoa já avaliou e conta o que falta para liberar', async () => {
    mockMyProjects([project('p1', new Date('2026-12-01T12:00:00.000Z'))]);
    mockTeammates(
      ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((id) =>
        teammate('p1', id, 'Front-end')
      )
    );
    findFeedbacks.mockResolvedValue([
      { projectId: 'p1', toUserId: 'a' },
      { projectId: 'p1', toUserId: 'b' },
    ]);

    const [result] = await getPendingFeedback(ME, { now: NOW });

    expect(result.pending.map(({ id }) => id)).toEqual([
      'c',
      'd',
      'e',
      'f',
      'g',
    ]);
    expect(result).toMatchObject({
      teammatesCount: 7,
      givenCount: 2,
      requiredToRelease: 5,
      remainingToRelease: 3,
    });
    expect(findFeedbacks).toHaveBeenCalledWith({
      where: { projectId: { in: ['p1'] }, fromUserId: ME },
      select: { projectId: true, toUserId: true },
    });
  });

  it('não mostra projeto em que a pessoa já avaliou todos os colegas', async () => {
    mockMyProjects([project('p1', new Date('2026-12-01T12:00:00.000Z'))]);
    mockTeammates([teammate('p1', 'ana', 'Front-end')]);
    findFeedbacks.mockResolvedValue([{ projectId: 'p1', toUserId: 'ana' }]);

    await expect(getPendingFeedback(ME, { now: NOW })).resolves.toEqual([]);
  });

  it('conta para a liberação as avaliações dadas a quem saiu da equipe', async () => {
    mockMyProjects([project('p1', new Date('2026-12-01T12:00:00.000Z'))]);
    mockTeammates([
      teammate('p1', 'ana', 'Front-end'),
      teammate('p1', 'bia', 'Back-end'),
    ]);
    findFeedbacks.mockResolvedValue([
      { projectId: 'p1', toUserId: 'ana' },
      { projectId: 'p1', toUserId: 'saiu' },
    ]);

    const [result] = await getPendingFeedback(ME, { now: NOW });

    expect(result.pending.map(({ id }) => id)).toEqual(['bia']);
    expect(result).toMatchObject({
      teammatesCount: 2,
      givenCount: 2,
      requiredToRelease: 2,
      remainingToRelease: 0,
    });
  });

  it('considera cada projeto separadamente', async () => {
    mockMyProjects([
      project('p1', new Date('2026-12-01T12:00:00.000Z')),
      project('p2', new Date('2026-12-05T12:00:00.000Z')),
    ]);
    mockTeammates([
      teammate('p1', 'ana', 'Front-end'),
      teammate('p2', 'ana', 'Back-end'),
    ]);
    findFeedbacks.mockResolvedValue([{ projectId: 'p1', toUserId: 'ana' }]);

    const result = await getPendingFeedback(ME, { now: NOW });

    expect(result.map(({ projectId }) => projectId)).toEqual(['p2']);
    expect(result[0].pending[0].stacks).toEqual(['Back-end']);
  });

  it('agrupa o projeto quando a pessoa assumiu mais de uma stack nele', async () => {
    mockMyProjects([
      project('p1', new Date('2026-12-01T12:00:00.000Z')),
      project('p1', new Date('2026-12-01T12:00:00.000Z')),
    ]);
    mockTeammates([teammate('p1', 'ana', 'Front-end')]);

    const result = await getPendingFeedback(ME, { now: NOW });

    expect(result).toHaveLength(1);
    expect(findStacks.mock.calls[1][0].where.projectId).toEqual({ in: ['p1'] });
  });

  it('ignora projeto concluído sem data de conclusão', async () => {
    mockMyProjects([project('p1', null)]);

    await expect(getPendingFeedback(ME, { now: NOW })).resolves.toEqual([]);
    expect(findFeedbacks).not.toHaveBeenCalled();
  });

  it('ordena pelo prazo mais curto', async () => {
    mockMyProjects([
      project('recente', new Date('2026-12-08T12:00:00.000Z')),
      project('antigo', new Date('2026-11-28T12:00:00.000Z')),
    ]);
    mockTeammates([
      teammate('recente', 'ana', 'Front-end'),
      teammate('antigo', 'bia', 'Front-end'),
    ]);

    const result = await getPendingFeedback(ME, { now: NOW });

    expect(result.map(({ projectId }) => projectId)).toEqual([
      'antigo',
      'recente',
    ]);
  });

  it('filtra por projeto quando informado', async () => {
    mockMyProjects([]);

    await getPendingFeedback(ME, { projectId: 'p1', now: NOW });

    expect(findStacks.mock.calls[0][0].where).toMatchObject({
      userId: ME,
      projectId: 'p1',
    });
  });
});
