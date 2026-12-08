/**
 * @jest-environment node
 */

import { GET, POST } from '@/app/api/feedback/route';
import { MESSAGES } from '@/constants/messages';
import { checkAuth } from '@/lib/check-auth';
import { logger } from '@/lib/logger';
import { prisma } from '@/lib/prisma';
import { ROLE_GROUPS } from '@/lib/roles';
import { Prisma, ProjectStatus } from '@prisma/client';
import { NextRequest } from 'next/server';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    feedback: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
    },
    project: {
      findUnique: jest.fn(),
    },
    stackTaken: {
      findMany: jest.fn(),
    },
  },
}));

jest.mock('@/lib/check-auth', () => ({
  checkAuth: jest.fn(),
}));

jest.mock('@/lib/logger', () => ({
  logger: {
    error: jest.fn(),
  },
}));

const NOW = new Date('2026-12-10T12:00:00.000Z');
const COMPLETED_AT = new Date('2026-12-01T12:00:00.000Z');

const validPayload = {
  projectId: 'project-1',
  toUserId: 'user-2',
  attributes: ['COMUNICA_IMPEDIMENTOS', 'APOIA_A_EQUIPE'],
  comment: 'Ótima colaboração.',
};

function createRequest(payload: unknown) {
  return {
    json: async () => payload,
  } as unknown as NextRequest;
}

async function send(payload: unknown) {
  const response = (await POST(createRequest(payload))) as Response;
  return { response, body: await response.json() };
}

function authorizeUser(userId = 'user-1') {
  (checkAuth as jest.Mock).mockResolvedValue({
    authorized: true,
    session: { user: { id: userId, role: 'USER' } },
  });
}

function mockProject(overrides = {}) {
  (prisma.project.findUnique as jest.Mock).mockResolvedValue({
    status: ProjectStatus.CONCLUIDO,
    completedAt: COMPLETED_AT,
    ...overrides,
  });
}

function mockParticipants(userIds: string[]) {
  (prisma.stackTaken.findMany as jest.Mock).mockResolvedValue(
    userIds.map((userId) => ({ userId }))
  );
}

describe('POST /api/feedback', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers({ now: NOW });
    authorizeUser();
    mockProject();
    mockParticipants(['user-1', 'user-2']);
    (prisma.feedback.findUnique as jest.Mock).mockResolvedValue(null);
    (prisma.feedback.create as jest.Mock).mockResolvedValue({
      id: 'feedback-1',
      projectId: 'project-1',
      toUserId: 'user-2',
      comment: 'Ótima colaboração.',
      createdAt: NOW,
      attributes: [
        { attribute: 'COMUNICA_IMPEDIMENTOS' },
        { attribute: 'APOIA_A_EQUIPE' },
      ],
    });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('exige sessão de qualquer papel', async () => {
    await send(validPayload);

    expect(checkAuth).toHaveBeenCalledWith({
      allowedRoles: ROLE_GROUPS.ALL,
    });
  });

  it('cria a avaliação com os comportamentos na mesma escrita', async () => {
    const { response, body } = await send(validPayload);

    expect(response.status).toBe(201);
    expect(body).toMatchObject({
      success: true,
      message: MESSAGES.FEEDBACK.CREATED,
      data: {
        id: 'feedback-1',
        attributes: ['COMUNICA_IMPEDIMENTOS', 'APOIA_A_EQUIPE'],
      },
    });

    expect(prisma.feedback.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          projectId: 'project-1',
          fromUserId: 'user-1',
          toUserId: 'user-2',
          comment: 'Ótima colaboração.',
          attributes: {
            create: [
              { attribute: 'COMUNICA_IMPEDIMENTOS' },
              { attribute: 'APOIA_A_EQUIPE' },
            ],
          },
        },
      })
    );
    expect(logger.error).not.toHaveBeenCalled();
  });

  it('nunca devolve quem avaliou', async () => {
    const { body } = await send(validPayload);

    const { select } = (prisma.feedback.create as jest.Mock).mock.calls[0][0];
    expect(select).not.toHaveProperty('fromUserId');
    expect(select).not.toHaveProperty('fromUser');
    expect(body.data).not.toHaveProperty('fromUserId');
  });

  it('aceita avaliação sem nenhum comportamento e sem texto', async () => {
    const { response } = await send({
      projectId: 'project-1',
      toUserId: 'user-2',
    });

    expect(response.status).toBe(201);
    expect(prisma.feedback.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          comment: undefined,
          attributes: { create: [] },
        }),
      })
    );
  });

  it('ignora a antiga autorização de publicação enviada no corpo', async () => {
    await send({ ...validPayload, publicationAllowed: true });

    const { data } = (prisma.feedback.create as jest.Mock).mock.calls[0][0];
    expect(data).not.toHaveProperty('publicationAllowed');
  });

  describe('validação do corpo', () => {
    it.each([
      [
        'mais de 3 comportamentos',
        {
          attributes: [
            'COMUNICA_IMPEDIMENTOS',
            'APOIA_A_EQUIPE',
            'RECEBE_REVISAO',
            'ADAPTA_A_MUDANCA',
          ],
        },
      ],
      [
        'comportamento repetido',
        { attributes: ['APOIA_A_EQUIPE', 'APOIA_A_EQUIPE'] },
      ],
      ['comportamento fora da lista', { attributes: ['ENTREGA_NO_PRAZO'] }],
    ])('recusa %s', async (_, override) => {
      const { response, body } = await send({ ...validPayload, ...override });

      expect(response.status).toBe(400);
      expect(body.message).toBe(MESSAGES.GENERAL.INVALID_DATA);
      expect(prisma.feedback.create).not.toHaveBeenCalled();
    });

    it('ignora a nota, que não existe mais', async () => {
      await send({ ...validPayload, rating: 5 });

      const { data } = (prisma.feedback.create as jest.Mock).mock.calls[0][0];
      expect(data).not.toHaveProperty('rating');
    });
  });

  it('impede autoavaliação', async () => {
    const { response, body } = await send({
      ...validPayload,
      toUserId: 'user-1',
    });

    expect(response.status).toBe(400);
    expect(body.message).toBe(MESSAGES.FEEDBACK.SELF_FEEDBACK);
    expect(prisma.project.findUnique).not.toHaveBeenCalled();
  });

  it('responde 404 quando o projeto não existe', async () => {
    (prisma.project.findUnique as jest.Mock).mockResolvedValue(null);

    const { response, body } = await send(validPayload);

    expect(response.status).toBe(404);
    expect(body.message).toBe(MESSAGES.PROJECT.NOT_FOUND);
  });

  describe('janela de avaliação', () => {
    it('recusa projeto que não está concluído', async () => {
      mockProject({ status: ProjectStatus.EM_ANDAMENTO, completedAt: null });

      const { response, body } = await send(validPayload);

      expect(response.status).toBe(400);
      expect(body.message).toBe(MESSAGES.FEEDBACK.PROJECT_NOT_COMPLETED);
      expect(prisma.feedback.create).not.toHaveBeenCalled();
    });

    it('recusa depois dos 14 dias da conclusão', async () => {
      mockProject({ completedAt: new Date('2026-11-20T12:00:00.000Z') });

      const { response, body } = await send(validPayload);

      expect(response.status).toBe(400);
      expect(body.message).toBe(MESSAGES.FEEDBACK.WINDOW_CLOSED);
      expect(prisma.feedback.create).not.toHaveBeenCalled();
    });

    it('recusa projeto concluído sem data de conclusão', async () => {
      mockProject({ completedAt: null });

      const { response, body } = await send(validPayload);

      expect(response.status).toBe(400);
      expect(body.message).toBe(MESSAGES.FEEDBACK.WINDOW_CLOSED);
    });
  });

  describe('participação', () => {
    it.each([
      ['quem avalia', ['user-2']],
      ['quem é avaliado', ['user-1']],
    ])('recusa quando %s não assumiu stack no projeto', async (_, ids) => {
      mockParticipants(ids);

      const { response, body } = await send(validPayload);

      expect(response.status).toBe(400);
      expect(body.message).toBe(MESSAGES.FEEDBACK.NO_PARTICIPATION);
      expect(prisma.feedback.create).not.toHaveBeenCalled();
    });

    it('consulta a participação só das duas pessoas no projeto', async () => {
      await send(validPayload);

      expect(prisma.stackTaken.findMany).toHaveBeenCalledWith({
        where: { projectId: 'project-1', userId: { in: ['user-1', 'user-2'] } },
        select: { userId: true },
      });
    });
  });

  describe('uma avaliação por par e projeto', () => {
    it('recusa a segunda avaliação', async () => {
      (prisma.feedback.findUnique as jest.Mock).mockResolvedValue({
        id: 'feedback-1',
      });

      const { response, body } = await send(validPayload);

      expect(response.status).toBe(400);
      expect(body.message).toBe(MESSAGES.FEEDBACK.ALREADY_GIVEN);
      expect(prisma.feedback.create).not.toHaveBeenCalled();
    });

    it('recusa quando duas avaliações iguais chegam ao mesmo tempo', async () => {
      (prisma.feedback.create as jest.Mock).mockRejectedValue(
        new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
          code: 'P2002',
          clientVersion: 'test',
        })
      );

      const { response, body } = await send(validPayload);

      expect(response.status).toBe(400);
      expect(body.message).toBe(MESSAGES.FEEDBACK.ALREADY_GIVEN);
      expect(logger.error).not.toHaveBeenCalled();
    });
  });

  it('registra erro estruturado quando a gravação falha', async () => {
    (prisma.feedback.create as jest.Mock).mockRejectedValue(
      new Error('Database failed')
    );

    const { response, body } = await send(validPayload);

    expect(response.status).toBe(500);
    expect(body.message).toBe(MESSAGES.FEEDBACK.INTERNAL_ERROR);
    expect(logger.error).toHaveBeenCalledWith(
      'Erro ao criar feedback:',
      'POST /api/feedback',
      { error: 'Database failed' }
    );
  });
});

describe('GET /api/feedback', () => {
  const request = {
    url: 'http://localhost/api/feedback?projectId=project-1',
  } as unknown as NextRequest;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('é restrita a ADMIN, porque devolve a autoria', async () => {
    (checkAuth as jest.Mock).mockResolvedValue({
      authorized: true,
      session: { user: { id: 'admin-1', role: 'ADMIN' } },
    });
    (prisma.feedback.findMany as jest.Mock).mockResolvedValue([]);

    const response = (await GET(request)) as Response;

    expect(checkAuth).toHaveBeenCalledWith({
      allowedRoles: ROLE_GROUPS.ADMIN,
    });
    expect(response.status).toBe(200);
  });

  it('não consulta o banco quando a pessoa não é ADMIN', async () => {
    const forbidden = new Response(null, { status: 403 });
    (checkAuth as jest.Mock).mockResolvedValue({
      authorized: false,
      response: forbidden,
    });

    const response = await GET(request);

    expect(response).toBe(forbidden);
    expect(prisma.feedback.findMany).not.toHaveBeenCalled();
  });
});
