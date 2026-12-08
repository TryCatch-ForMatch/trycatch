/**
 * @jest-environment node
 */

import { NextRequest } from 'next/server';
import { PATCH } from '@/app/api/feedback/[id]/publication/route';
import { MESSAGES } from '@/constants/messages';
import { checkAuth } from '@/lib/check-auth';
import { getReleaseInfo } from '@/lib/feedback-received.service';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    feedback: { findUnique: jest.fn(), update: jest.fn() },
  },
}));
jest.mock('@/lib/check-auth', () => ({ checkAuth: jest.fn() }));
jest.mock('@/lib/logger', () => ({ logger: { error: jest.fn() } }));
jest.mock('@/lib/feedback-received.service', () => ({
  ...jest.requireActual('@/lib/feedback-received.service'),
  getReleaseInfo: jest.fn(),
}));

const findFeedback = prisma.feedback.findUnique as jest.Mock;
const updateFeedback = prisma.feedback.update as jest.Mock;
const mockedReleaseInfo = getReleaseInfo as jest.Mock;

const feedback = (overrides = {}) => ({
  id: 'f1',
  projectId: 'p1',
  toUserId: 'me',
  comment: 'Avisou cedo quando travou.',
  publicationAllowed: true,
  hiddenByAdmin: false,
  ...overrides,
});

function releaseInfo(overrides = {}) {
  mockedReleaseInfo.mockResolvedValue(
    new Map([
      [
        'p1',
        {
          teammatesCount: 2,
          givenCount: 2,
          releasedByRequest: false,
          ...overrides,
        },
      ],
    ])
  );
}

async function send(body: unknown, id = 'f1') {
  const request = { json: async () => body } as unknown as NextRequest;
  const response = (await PATCH(request, {
    params: Promise.resolve({ id }),
  })) as Response;
  return { response, body: await response.json() };
}

beforeEach(() => {
  jest.clearAllMocks();
  (checkAuth as jest.Mock).mockResolvedValue({
    authorized: true,
    session: { user: { id: 'me', role: 'USER' } },
  });
  findFeedback.mockResolvedValue(feedback());
  releaseInfo();
  updateFeedback.mockImplementation(({ data }) =>
    Promise.resolve({ id: 'f1', ...data })
  );
});

describe('PATCH /api/feedback/[id]/publication', () => {
  it('publica um texto autorizado, destinado à pessoa e liberado', async () => {
    const { response, body } = await send({ published: true });

    expect(response.status).toBe(200);
    expect(body).toMatchObject({
      message: MESSAGES.FEEDBACK.PUBLICATION_UPDATED,
      data: { id: 'f1', publishedByReceiver: true },
    });
    expect(mockedReleaseInfo).toHaveBeenCalledWith('me', ['p1']);
    expect(updateFeedback).toHaveBeenCalledWith({
      where: { id: 'f1' },
      data: { publishedByReceiver: true },
      select: { id: true, publishedByReceiver: true },
    });
  });

  it('publica quando a liberação veio por pedido', async () => {
    releaseInfo({ givenCount: 0, releasedByRequest: true });

    const { response } = await send({ published: true });

    expect(response.status).toBe(200);
  });

  it.each([{}, { published: 'sim' }, null])(
    'recusa corpo inválido (%p)',
    async (payload) => {
      const { response } = await send(payload);

      expect(response.status).toBe(400);
      expect(findFeedback).not.toHaveBeenCalled();
    }
  );

  it.each([
    ['não existe', null],
    ['é de outra pessoa', feedback({ toUserId: 'outra' })],
    ['foi ocultada pela administração', feedback({ hiddenByAdmin: true })],
  ])('responde 404 quando a avaliação %s', async (_case, row) => {
    findFeedback.mockResolvedValue(row);

    const { response, body } = await send({ published: true });

    expect(response.status).toBe(404);
    expect(body.message).toBe(MESSAGES.FEEDBACK.NOT_FOUND);
    expect(updateFeedback).not.toHaveBeenCalled();
  });

  it.each([
    [
      'sem autorização de quem escreveu',
      feedback({ publicationAllowed: false }),
    ],
    ['sem texto', feedback({ comment: null })],
  ])('recusa publicar texto %s', async (_case, row) => {
    findFeedback.mockResolvedValue(row);

    const { response, body } = await send({ published: true });

    expect(response.status).toBe(400);
    expect(body.message).toBe(MESSAGES.FEEDBACK.PUBLICATION_NOT_ALLOWED);
    expect(updateFeedback).not.toHaveBeenCalled();
  });

  it('recusa publicar antes da liberação', async () => {
    releaseInfo({ givenCount: 1 });

    const { response, body } = await send({ published: true });

    expect(response.status).toBe(403);
    expect(body.message).toBe(MESSAGES.FEEDBACK.NOT_RELEASED);
    expect(updateFeedback).not.toHaveBeenCalled();
  });

  it('recusa publicar quando a pessoa não participa mais do projeto', async () => {
    mockedReleaseInfo.mockResolvedValue(new Map());

    const { response } = await send({ published: true });

    expect(response.status).toBe(403);
  });

  it('tirar do portfólio é sempre permitido, sem checar a liberação', async () => {
    findFeedback.mockResolvedValue(feedback({ publicationAllowed: false }));

    const { response, body } = await send({ published: false });

    expect(response.status).toBe(200);
    expect(body.data).toEqual({ id: 'f1', publishedByReceiver: false });
    expect(mockedReleaseInfo).not.toHaveBeenCalled();
  });

  it('responde 500 quando o banco falha', async () => {
    updateFeedback.mockRejectedValue(new Error('Banco fora'));

    const { response } = await send({ published: true });

    expect(response.status).toBe(500);
  });
});
