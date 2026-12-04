/**
 * @jest-environment node
 */

import { NextRequest } from 'next/server';
import { POST } from '@/app/api/feedback/report/route';
import { MESSAGES } from '@/constants/messages';
import { checkAuth } from '@/lib/check-auth';
import { logger } from '@/lib/logger';
import { prisma } from '@/lib/prisma';
import { ROLE_GROUPS } from '@/lib/roles';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    stackTaken: { findMany: jest.fn() },
    feedback: { findUnique: jest.fn() },
    feedbackReport: { create: jest.fn() },
  },
}));

jest.mock('@/lib/check-auth', () => ({ checkAuth: jest.fn() }));
jest.mock('@/lib/logger', () => ({ logger: { error: jest.fn() } }));

const findParticipants = prisma.stackTaken.findMany as jest.Mock;
const findFeedback = prisma.feedback.findUnique as jest.Mock;
const createReport = prisma.feedbackReport.create as jest.Mock;

const CREATED_REPORT = {
  id: 'report-1',
  type: 'TEAM_MEMBER',
  status: 'OPEN',
  createdAt: new Date('2026-12-04T12:00:00.000Z'),
};

const teamMemberReport = {
  type: 'TEAM_MEMBER',
  projectId: 'project-1',
  reportedUserId: 'user-2',
  reason: 'Faltou com respeito nas reuniões.',
};

const receivedTextReport = {
  type: 'RECEIVED_TEXT',
  feedbackId: 'feedback-1',
  reason: 'Texto ofensivo.',
};

function createRequest(payload: unknown) {
  return { json: async () => payload } as unknown as NextRequest;
}

async function send(payload: unknown) {
  const response = (await POST(createRequest(payload))) as Response;
  return { response, body: await response.json() };
}

function authorize(userId = 'user-1') {
  (checkAuth as jest.Mock).mockResolvedValue({
    authorized: true,
    session: { user: { id: userId, role: 'USER' } },
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  authorize();
  createReport.mockResolvedValue(CREATED_REPORT);
});

describe('POST /api/feedback/report', () => {
  it('exige sessão de qualquer papel', async () => {
    findParticipants.mockResolvedValue([
      { userId: 'user-1' },
      { userId: 'user-2' },
    ]);

    await send(teamMemberReport);

    expect(checkAuth).toHaveBeenCalledWith({ allowedRoles: ROLE_GROUPS.ALL });
  });

  it('não grava nada sem sessão', async () => {
    const unauthorized = new Response(null, { status: 401 });
    (checkAuth as jest.Mock).mockResolvedValue({
      authorized: false,
      response: unauthorized,
    });

    const response = await POST(createRequest(teamMemberReport));

    expect(response).toBe(unauthorized);
    expect(createReport).not.toHaveBeenCalled();
  });

  it('recusa corpo que não é JSON', async () => {
    const request = {
      json: async () => {
        throw new SyntaxError('Unexpected token');
      },
    } as unknown as NextRequest;

    const response = (await POST(request)) as Response;

    expect(response.status).toBe(400);
    expect(createReport).not.toHaveBeenCalled();
  });

  it.each([
    ['sem motivo', { ...teamMemberReport, reason: '  ' }],
    ['tipo desconhecido', { ...teamMemberReport, type: 'OUTRO' }],
  ])('recusa denúncia %s', async (_, payload) => {
    const { response, body } = await send(payload);

    expect(response.status).toBe(400);
    expect(body.message).toBe(MESSAGES.GENERAL.INVALID_DATA);
    expect(createReport).not.toHaveBeenCalled();
  });

  describe('relato sobre alguém da equipe (TEAM_MEMBER)', () => {
    it('registra o relato em aberto e devolve só a própria denúncia', async () => {
      findParticipants.mockResolvedValue([
        { userId: 'user-1' },
        { userId: 'user-2' },
      ]);

      const { response, body } = await send(teamMemberReport);

      expect(response.status).toBe(201);
      expect(body.message).toBe(MESSAGES.FEEDBACK.REPORT_CREATED);
      expect(body.data).toEqual({
        ...CREATED_REPORT,
        createdAt: CREATED_REPORT.createdAt.toISOString(),
      });
      expect(createReport).toHaveBeenCalledWith({
        data: {
          type: 'TEAM_MEMBER',
          projectId: 'project-1',
          reporterId: 'user-1',
          reportedUserId: 'user-2',
          reason: 'Faltou com respeito nas reuniões.',
        },
        select: { id: true, type: true, status: true, createdAt: true },
      });
    });

    it('não deixa relatar sobre si', async () => {
      const { response, body } = await send({
        ...teamMemberReport,
        reportedUserId: 'user-1',
      });

      expect(response.status).toBe(400);
      expect(body.message).toBe(MESSAGES.FEEDBACK.REPORT_SELF);
      expect(findParticipants).not.toHaveBeenCalled();
      expect(createReport).not.toHaveBeenCalled();
    });

    it.each([
      ['quem relata', [{ userId: 'user-2' }]],
      ['quem é relatado', [{ userId: 'user-1' }]],
    ])(
      'recusa quando %s não assumiu stack no projeto',
      async (_, participants) => {
        findParticipants.mockResolvedValue(participants);

        const { response, body } = await send(teamMemberReport);

        expect(response.status).toBe(400);
        expect(body.message).toBe(MESSAGES.FEEDBACK.NO_PARTICIPATION);
        expect(createReport).not.toHaveBeenCalled();
      }
    );

    it('consulta a participação só das duas pessoas no projeto', async () => {
      findParticipants.mockResolvedValue([]);

      await send(teamMemberReport);

      expect(findParticipants).toHaveBeenCalledWith({
        where: { projectId: 'project-1', userId: { in: ['user-1', 'user-2'] } },
        select: { userId: true },
      });
    });
  });

  describe('denúncia de texto recebido (RECEIVED_TEXT)', () => {
    it('registra a denúncia de quem recebeu o feedback', async () => {
      findFeedback.mockResolvedValue({
        projectId: 'project-1',
        toUserId: 'user-1',
      });

      const { response } = await send(receivedTextReport);

      expect(response.status).toBe(201);
      expect(findFeedback).toHaveBeenCalledWith({
        where: { id: 'feedback-1' },
        select: { projectId: true, toUserId: true },
      });
      expect(createReport).toHaveBeenCalledWith(
        expect.objectContaining({
          data: {
            type: 'RECEIVED_TEXT',
            projectId: 'project-1',
            reporterId: 'user-1',
            feedbackId: 'feedback-1',
            reason: 'Texto ofensivo.',
          },
        })
      );
    });

    it('não registra a autoria do texto na denúncia', async () => {
      findFeedback.mockResolvedValue({
        projectId: 'project-1',
        toUserId: 'user-1',
      });

      await send(receivedTextReport);

      const { data } = createReport.mock.calls[0][0];
      expect(data).not.toHaveProperty('reportedUserId');
      const { select } = findFeedback.mock.calls[0][0];
      expect(select).not.toHaveProperty('fromUserId');
    });

    it('responde como inexistente para quem não recebeu o feedback', async () => {
      findFeedback.mockResolvedValue({
        projectId: 'project-1',
        toUserId: 'user-3',
      });

      const { response, body } = await send(receivedTextReport);

      expect(response.status).toBe(404);
      expect(body.message).toBe(MESSAGES.FEEDBACK.NOT_FOUND);
      expect(createReport).not.toHaveBeenCalled();
    });

    it('responde 404 quando o feedback não existe', async () => {
      findFeedback.mockResolvedValue(null);

      const { response, body } = await send(receivedTextReport);

      expect(response.status).toBe(404);
      expect(body.message).toBe(MESSAGES.FEEDBACK.NOT_FOUND);
    });
  });

  it('registra erro estruturado quando a gravação falha', async () => {
    findFeedback.mockResolvedValue({
      projectId: 'project-1',
      toUserId: 'user-1',
    });
    createReport.mockRejectedValue(new Error('Database failed'));

    const { response, body } = await send(receivedTextReport);

    expect(response.status).toBe(500);
    expect(body.message).toBe(MESSAGES.FEEDBACK.INTERNAL_ERROR);
    expect(logger.error).toHaveBeenCalledWith(
      'Erro ao registrar denúncia:',
      'POST /api/feedback/report',
      { error: 'Database failed' }
    );
  });
});
