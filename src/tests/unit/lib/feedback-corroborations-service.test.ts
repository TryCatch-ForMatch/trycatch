/**
 * @jest-environment node
 */

import {
  getCorroborations,
  getRecognizedBehaviors,
} from '@/lib/feedback-corroborations.service';
import { getReleaseInfo } from '@/lib/feedback-received.service';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: { feedback: { findMany: jest.fn() } },
}));

jest.mock('@/lib/feedback-received.service', () => ({
  ...jest.requireActual('@/lib/feedback-received.service'),
  getReleaseInfo: jest.fn(),
}));

const findReceived = prisma.feedback.findMany as jest.Mock;
const releaseInfo = getReleaseInfo as jest.Mock;

const feedback = (
  projectId: string,
  fromUserId: string,
  ...attrs: string[]
) => ({
  projectId,
  fromUserId,
  attributes: attrs.map((attribute) => ({ attribute })),
});

// Liberado: avaliou toda a equipe. Não liberado: não avaliou ninguém.
const released = { teammatesCount: 3, givenCount: 3, releasedByRequest: false };
const notReleased = {
  teammatesCount: 3,
  givenCount: 0,
  releasedByRequest: false,
};
const byRequest = { teammatesCount: 3, givenCount: 0, releasedByRequest: true };

function releaseMap(entries: Record<string, object>) {
  releaseInfo.mockResolvedValue(new Map(Object.entries(entries)));
}

beforeEach(() => {
  jest.clearAllMocks();
  releaseMap({ p1: released, p2: released });
});

describe('getCorroborations', () => {
  it('busca só as avaliações recebidas e não ocultadas, sem a autoria na saída', async () => {
    findReceived.mockResolvedValue([]);

    await expect(getCorroborations('me')).resolves.toEqual([]);
    expect(findReceived).toHaveBeenCalledWith({
      where: { toUserId: 'me', hiddenByAdmin: false },
      select: {
        projectId: true,
        fromUserId: true,
        attributes: { select: { attribute: true } },
      },
    });
    expect(releaseInfo).not.toHaveBeenCalled();
  });

  it('conta pessoas e projetos distintos por comportamento', async () => {
    findReceived.mockResolvedValue([
      feedback('p1', 'ana', 'ENTREGA_O_COMBINADO'),
      feedback('p1', 'bia', 'ENTREGA_O_COMBINADO'),
      // A mesma pessoa em outro projeto conta uma pessoa, dois projetos.
      feedback('p2', 'ana', 'ENTREGA_O_COMBINADO'),
      feedback('p2', 'caio', 'ENTREGA_O_COMBINADO'),
    ]);

    const result = await getCorroborations('me');

    expect(releaseInfo).toHaveBeenCalledWith('me', ['p1', 'p2']);
    expect(result).toEqual([
      { attribute: 'ENTREGA_O_COMBINADO', people: 3, projects: 2 },
    ]);
  });

  it('mostra o comportamento a partir de uma pessoa, sem mínimo', async () => {
    findReceived.mockResolvedValue([
      feedback('p1', 'ana', 'ENTREGA_O_COMBINADO', 'APOIA_A_EQUIPE'),
    ]);

    const result = await getCorroborations('me');

    expect(result).toEqual([
      { attribute: 'ENTREGA_O_COMBINADO', people: 1, projects: 1 },
      { attribute: 'APOIA_A_EQUIPE', people: 1, projects: 1 },
    ]);
  });

  it('ignora projetos sem liberação e aceita a liberação por pedido', async () => {
    releaseMap({ p1: released, p2: notReleased, p3: byRequest });
    findReceived.mockResolvedValue([
      feedback('p1', 'ana', 'ENTREGA_O_COMBINADO'),
      feedback('p2', 'bia', 'ENTREGA_O_COMBINADO'),
      feedback('p2', 'caio', 'ENTREGA_O_COMBINADO'),
      feedback('p3', 'davi', 'ENTREGA_O_COMBINADO'),
      feedback('p3', 'eva', 'ENTREGA_O_COMBINADO'),
    ]);

    const result = await getCorroborations('me');

    expect(result).toEqual([
      { attribute: 'ENTREGA_O_COMBINADO', people: 3, projects: 2 },
    ]);
  });

  it('ignora projetos em que a pessoa não está mais na equipe', async () => {
    // p9 fica fora do mapa de liberação: a pessoa não tem stack nele.
    releaseMap({ p1: released });
    findReceived.mockResolvedValue([
      feedback('p1', 'ana', 'ENTREGA_O_COMBINADO'),
      feedback('p1', 'bia', 'ENTREGA_O_COMBINADO'),
      feedback('p1', 'caio', 'ENTREGA_O_COMBINADO'),
      feedback('p9', 'davi', 'ENTREGA_O_COMBINADO'),
    ]);

    await expect(getCorroborations('me')).resolves.toEqual([
      { attribute: 'ENTREGA_O_COMBINADO', people: 3, projects: 1 },
    ]);
  });

  it('ordena por pessoas, depois projetos, depois a ordem fixa dos comportamentos', async () => {
    releaseMap({ p1: released, p2: released, p3: released });
    findReceived.mockResolvedValue([
      feedback(
        'p1',
        'ana',
        'APOIA_A_EQUIPE',
        'ENTREGA_O_COMBINADO',
        'COMUNICA_IMPEDIMENTOS'
      ),
      feedback(
        'p1',
        'bia',
        'APOIA_A_EQUIPE',
        'ENTREGA_O_COMBINADO',
        'COMUNICA_IMPEDIMENTOS'
      ),
      feedback(
        'p2',
        'caio',
        'APOIA_A_EQUIPE',
        'ENTREGA_O_COMBINADO',
        'COMUNICA_IMPEDIMENTOS'
      ),
      feedback('p3', 'davi', 'APOIA_A_EQUIPE'),
      feedback('p1', 'eva', 'ENTREGA_O_COMBINADO'),
    ]);

    const result = await getCorroborations('me');

    expect(result).toEqual([
      { attribute: 'APOIA_A_EQUIPE', people: 4, projects: 3 },
      { attribute: 'ENTREGA_O_COMBINADO', people: 4, projects: 2 },
      { attribute: 'COMUNICA_IMPEDIMENTOS', people: 3, projects: 2 },
    ]);
  });
});

describe('getRecognizedBehaviors (#631)', () => {
  it('conta comportamentos diferentes e cada projeto uma vez só', async () => {
    findReceived.mockResolvedValue([
      feedback('p1', 'ana', 'COMUNICA_IMPEDIMENTOS', 'ENTREGA_O_COMBINADO'),
      feedback('p1', 'bia', 'ENTREGA_O_COMBINADO'),
      feedback('p2', 'ana', 'APOIA_A_EQUIPE'),
    ]);

    await expect(getRecognizedBehaviors('luana')).resolves.toEqual({
      count: 3,
      projects: 2,
    });
  });

  it('não conta projeto sem liberação nem avaliação sem comportamento', async () => {
    releaseMap({ p1: released, p2: notReleased, p3: released });
    findReceived.mockResolvedValue([
      feedback('p1', 'ana', 'ENTREGA_O_COMBINADO'),
      feedback('p2', 'bia', 'APOIA_A_EQUIPE'),
      feedback('p3', 'caio'),
    ]);

    await expect(getRecognizedBehaviors('luana')).resolves.toEqual({
      count: 1,
      projects: 1,
    });
  });

  it('busca só avaliações não ocultadas', async () => {
    findReceived.mockResolvedValue([]);

    await expect(getRecognizedBehaviors('luana')).resolves.toEqual({
      count: 0,
      projects: 0,
    });
    expect(findReceived).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { toUserId: 'luana', hiddenByAdmin: false },
      })
    );
  });
});
