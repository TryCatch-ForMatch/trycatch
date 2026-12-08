/**
 * @jest-environment node
 */

import { ProjectStatus } from '@prisma/client';
import {
  getReceivedFeedback,
  getReceivedStatus,
  getReleaseInfo,
  isReleased,
} from '@/lib/feedback-received.service';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    stackTaken: { findMany: jest.fn() },
    feedback: { findMany: jest.fn() },
    feedbackRelease: { findMany: jest.fn() },
  },
}));

const findStacks = prisma.stackTaken.findMany as jest.Mock;
const findFeedbacks = prisma.feedback.findMany as jest.Mock;
const findReleases = prisma.feedbackRelease.findMany as jest.Mock;

const NOW = new Date('2026-12-10T12:00:00.000Z');
const ME = 'me';
// Concluído há 5 dias: janela aberta até 19/12.
const OPEN = new Date('2026-12-05T12:00:00.000Z');
// Concluído há 20 dias: janela fechada.
const CLOSED = new Date('2026-11-20T12:00:00.000Z');

const myProject = (id: string, completedAt: Date | null) => ({
  project: { id, name: `Projeto ${id}`, completedAt },
});

const member = (projectId: string, userId: string) => ({ projectId, userId });

const given = (projectId: string, toUserId: string) => ({
  projectId,
  toUserId,
});

const received = (
  id: string,
  projectId: string,
  overrides: Partial<{
    attributes: { attribute: string }[];
    comment: string | null;
    publicationAllowed: boolean;
    publishedByReceiver: boolean;
  }> = {}
) => ({
  id,
  projectId,
  attributes: [{ attribute: 'ENTREGA_O_COMBINADO' }],
  comment: null,
  publicationAllowed: false,
  publishedByReceiver: false,
  ...overrides,
});

/**
 * Ordem das consultas em `getReceivedFeedback`: os projetos da pessoa e, em
 * paralelo, as avaliações recebidas e os dados de liberação (membros,
 * avaliações dadas e liberações por pedido).
 */
function mockReceived({
  projects,
  members,
  receivedRows,
  givenRows = [],
  releases = [],
}: {
  projects: ReturnType<typeof myProject>[];
  members: ReturnType<typeof member>[];
  receivedRows: ReturnType<typeof received>[];
  givenRows?: ReturnType<typeof given>[];
  releases?: { projectId: string }[];
}) {
  findStacks.mockResolvedValueOnce(projects).mockResolvedValueOnce(members);
  findFeedbacks.mockImplementation(({ where }) =>
    Promise.resolve(where.toUserId ? receivedRows : givenRows)
  );
  findReleases.mockResolvedValue(releases);
}

beforeEach(() => {
  jest.resetAllMocks();
});

describe('isReleased', () => {
  it.each([
    [2, 2, false, true],
    [2, 1, false, false],
    [8, 5, false, true],
    [8, 4, false, false],
    [3, 0, true, true],
  ])(
    'com %i colegas e %i avaliações dadas (pedido: %s), liberado = %s',
    (teammatesCount, givenCount, releasedByRequest, expected) => {
      expect(
        isReleased({ teammatesCount, givenCount, releasedByRequest })
      ).toBe(expected);
    }
  );
});

describe('getReceivedStatus', () => {
  const notReleased = {
    teammatesCount: 3,
    givenCount: 1,
    releasedByRequest: false,
  };

  it('liberado vale mesmo com a janela fechada', () => {
    expect(
      getReceivedStatus({ ...notReleased, givenCount: 3 }, CLOSED, NOW)
    ).toBe('RELEASED');
  });

  it('não liberado com a janela aberta aguarda', () => {
    expect(getReceivedStatus(notReleased, OPEN, NOW)).toBe('WAITING');
  });

  it('não liberado com a janela fechada só por pedido', () => {
    expect(getReceivedStatus(notReleased, CLOSED, NOW)).toBe('CLOSED');
  });

  it('projeto sem completedAt (antes da #911) é tratado como janela fechada', () => {
    expect(getReceivedStatus(notReleased, null, NOW)).toBe('CLOSED');
  });
});

describe('getReleaseInfo', () => {
  it('não consulta nada sem projetos', async () => {
    await expect(getReleaseInfo(ME, [])).resolves.toEqual(new Map());
    expect(findStacks).not.toHaveBeenCalled();
  });

  it('conta colegas distintos e as avaliações dadas, mesmo a quem saiu da equipe', async () => {
    findStacks.mockResolvedValue([
      member('p1', ME),
      member('p1', 'ana'),
      member('p1', 'ana'),
      member('p1', 'bia'),
    ]);
    findFeedbacks.mockResolvedValue([given('p1', 'ana'), given('p1', 'saiu')]);
    findReleases.mockResolvedValue([]);

    const info = await getReleaseInfo(ME, ['p1']);

    expect(info.get('p1')).toEqual({
      teammatesCount: 2,
      givenCount: 2,
      releasedByRequest: false,
    });
  });

  it('não desfaz a liberação quando um colega avaliado sai da equipe', async () => {
    // 6 colegas, 5 avaliados: liberado. Um dos avaliados sai: ficam 5 colegas,
    // mas as 5 avaliações dadas continuam contando.
    findStacks.mockResolvedValue(
      [ME, 'c1', 'c2', 'c3', 'c4', 'c5'].map((id) => member('p1', id))
    );
    findFeedbacks.mockResolvedValue(
      ['c1', 'c2', 'c3', 'c4', 'saiu'].map((id) => given('p1', id))
    );
    findReleases.mockResolvedValue([]);

    const info = (await getReleaseInfo(ME, ['p1'])).get('p1');

    expect(info).toEqual({
      teammatesCount: 5,
      givenCount: 5,
      releasedByRequest: false,
    });
    expect(isReleased(info!)).toBe(true);
  });

  it('marca a liberação por pedido e ignora projeto de que a pessoa não participa', async () => {
    findStacks.mockResolvedValue([
      member('p1', ME),
      member('p1', 'ana'),
      member('p2', 'ana'),
    ]);
    findFeedbacks.mockResolvedValue([]);
    findReleases.mockResolvedValue([{ projectId: 'p1' }]);

    const info = await getReleaseInfo(ME, ['p1', 'p2']);

    expect(info.get('p1')?.releasedByRequest).toBe(true);
    expect(info.has('p2')).toBe(false);
    expect(findReleases).toHaveBeenCalledWith({
      where: { projectId: { in: ['p1', 'p2'] }, userId: ME },
      select: { projectId: true },
    });
  });
});

describe('getReceivedFeedback', () => {
  it('busca só projetos concluídos da pessoa', async () => {
    findStacks.mockResolvedValueOnce([]);

    await expect(getReceivedFeedback(ME, { now: NOW })).resolves.toEqual([]);
    expect(findStacks).toHaveBeenCalledWith({
      where: { userId: ME, project: { status: ProjectStatus.CONCLUIDO } },
      select: {
        project: { select: { id: true, name: true, completedAt: true } },
      },
    });
    expect(findFeedbacks).not.toHaveBeenCalled();
  });

  it('nunca busca a autoria e deixa de fora as avaliações ocultadas', async () => {
    mockReceived({
      projects: [myProject('p1', OPEN)],
      members: [member('p1', ME), member('p1', 'ana')],
      receivedRows: [],
    });

    await getReceivedFeedback(ME, { now: NOW });

    const receivedQuery = findFeedbacks.mock.calls.find(
      ([args]) => args.where.toUserId
    )?.[0];
    expect(receivedQuery.where).toEqual({
      projectId: { in: ['p1'] },
      toUserId: ME,
      hiddenByAdmin: false,
    });
    expect(receivedQuery.select).not.toHaveProperty('fromUserId');
    expect(receivedQuery.select).not.toHaveProperty('fromUser');
  });

  it('liberado pelo mínimo: devolve o conteúdo, sem a autoria', async () => {
    mockReceived({
      projects: [myProject('p1', OPEN)],
      members: [member('p1', ME), member('p1', 'ana'), member('p1', 'bia')],
      givenRows: [given('p1', 'ana'), given('p1', 'bia')],
      receivedRows: [
        received('f1', 'p1', {
          comment: 'Avisou cedo quando travou.',
          publicationAllowed: true,
        }),
      ],
    });

    const [project] = await getReceivedFeedback(ME, { now: NOW });

    expect(project).toEqual({
      projectId: 'p1',
      projectName: 'Projeto p1',
      windowClosesAt: new Date('2026-12-19T12:00:00.000Z'),
      status: 'RELEASED',
      releasedByRequest: false,
      receivedCount: 1,
      teammatesCount: 2,
      givenCount: 2,
      requiredToRelease: 2,
      remainingToRelease: 0,
      feedbacks: [
        {
          id: 'f1',
          attributes: ['ENTREGA_O_COMBINADO'],
          comment: 'Avisou cedo quando travou.',
          publicationAllowed: true,
          publishedByReceiver: false,
        },
      ],
    });
  });

  it('não liberado, dentro do prazo: só a contagem e o que falta', async () => {
    mockReceived({
      projects: [myProject('p1', OPEN)],
      members: [member('p1', ME), member('p1', 'ana'), member('p1', 'bia')],
      givenRows: [given('p1', 'ana')],
      receivedRows: [
        received('f1', 'p1', { comment: 'Texto que não pode sair.' }),
        received('f2', 'p1'),
      ],
    });

    const [project] = await getReceivedFeedback(ME, { now: NOW });

    expect(project).toMatchObject({
      status: 'WAITING',
      receivedCount: 2,
      remainingToRelease: 1,
      feedbacks: [],
    });
    expect(JSON.stringify(project)).not.toContain('Texto que não pode sair');
  });

  it('não liberado, prazo encerrado: estado CLOSED, sem conteúdo', async () => {
    mockReceived({
      projects: [myProject('p1', CLOSED)],
      members: [member('p1', ME), member('p1', 'ana')],
      receivedRows: [received('f1', 'p1')],
    });

    const [project] = await getReceivedFeedback(ME, { now: NOW });

    expect(project).toMatchObject({ status: 'CLOSED', feedbacks: [] });
  });

  it('liberado por pedido, mesmo sem ter avaliado ninguém', async () => {
    mockReceived({
      projects: [myProject('p1', CLOSED)],
      members: [member('p1', ME), member('p1', 'ana')],
      receivedRows: [received('f1', 'p1')],
      releases: [{ projectId: 'p1' }],
    });

    const [project] = await getReceivedFeedback(ME, { now: NOW });

    expect(project).toMatchObject({
      status: 'RELEASED',
      releasedByRequest: true,
      givenCount: 0,
    });
    expect(project.feedbacks).toHaveLength(1);
  });

  it('deixa de fora projetos sem avaliação recebida', async () => {
    mockReceived({
      projects: [myProject('p1', OPEN), myProject('p2', OPEN)],
      members: [
        member('p1', ME),
        member('p1', 'ana'),
        member('p2', ME),
        member('p2', 'bia'),
      ],
      receivedRows: [received('f1', 'p1')],
    });

    const result = await getReceivedFeedback(ME, { now: NOW });

    expect(result.map(({ projectId }) => projectId)).toEqual(['p1']);
  });

  it('ordena os textos sem seguir a data de envio: com texto primeiro', async () => {
    mockReceived({
      projects: [myProject('p1', OPEN)],
      members: [member('p1', ME), member('p1', 'ana')],
      givenRows: [given('p1', 'ana')],
      receivedRows: [
        received('f1', 'p1'),
        received('f2', 'p1', { comment: 'Zelou pelo prazo.' }),
        received('f3', 'p1', { comment: 'Ajudou no deploy.' }),
      ],
    });

    const [project] = await getReceivedFeedback(ME, { now: NOW });

    expect(project.feedbacks.map(({ id }) => id)).toEqual(['f3', 'f2', 'f1']);
  });

  it('lista os projetos mais recentes primeiro e os sem data por último', async () => {
    mockReceived({
      projects: [
        myProject('antigo', null),
        myProject('fechado', CLOSED),
        myProject('aberto', OPEN),
      ],
      members: ['antigo', 'fechado', 'aberto'].flatMap((id) => [
        member(id, ME),
        member(id, 'ana'),
      ]),
      receivedRows: [
        received('f1', 'antigo'),
        received('f2', 'fechado'),
        received('f3', 'aberto'),
      ],
    });

    const result = await getReceivedFeedback(ME, { now: NOW });

    expect(result.map(({ projectId }) => projectId)).toEqual([
      'aberto',
      'fechado',
      'antigo',
    ]);
    expect(result[2].windowClosesAt).toBeNull();
  });
});
