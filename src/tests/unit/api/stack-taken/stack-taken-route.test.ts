/**
 * @jest-environment node
 */

import { NextRequest } from 'next/server';
import { POST } from '@/app/api/stack-taken/route';
import { MESSAGES } from '@/constants/messages';
import { checkAuth } from '@/lib/check-auth';
import { checkProjectStatus } from '@/lib/check-project-status';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    project: { findUnique: jest.fn() },
    user: { findUnique: jest.fn() },
    projectStack: { findUnique: jest.fn() },
    stack: { findUnique: jest.fn() },
    stackTaken: { findFirst: jest.fn(), create: jest.fn() },
  },
}));

jest.mock('@/lib/check-auth', () => ({ checkAuth: jest.fn() }));
jest.mock('@/lib/check-project-status', () => ({
  checkProjectStatus: jest.fn(),
}));
jest.mock('@/lib/logger', () => ({
  logger: { info: jest.fn(), error: jest.fn() },
}));

const findProject = prisma.project.findUnique as jest.Mock;
const createStackTaken = prisma.stackTaken.create as jest.Mock;

const payload = {
  projectId: 'cmproject000000000000000001',
  projectStackId: 'cmprojectstack0000000000001',
  stackId: 'cmstack00000000000000000001',
};

async function send(body: unknown = payload) {
  const request = { json: async () => body } as unknown as NextRequest;
  const response = (await POST(request)) as Response;
  return { response, body: await response.json() };
}

beforeEach(() => {
  jest.clearAllMocks();
  (checkAuth as jest.Mock).mockResolvedValue({
    authorized: true,
    session: { user: { id: 'user-1', role: 'USER' } },
  });
  (prisma.projectStack.findUnique as jest.Mock).mockResolvedValue({
    id: payload.projectStackId,
    projectId: payload.projectId,
    stackId: payload.stackId,
  });
  (prisma.stack.findUnique as jest.Mock).mockResolvedValue({
    id: payload.stackId,
  });
  (prisma.stackTaken.findFirst as jest.Mock).mockResolvedValue(null);
  createStackTaken.mockResolvedValue({ id: 'taken-1', ...payload });
});

describe('POST /api/stack-taken', () => {
  it('recusa assumir stack em projeto concluído', async () => {
    findProject.mockResolvedValue({
      id: payload.projectId,
      status: 'CONCLUIDO',
    });

    const { response, body } = await send();

    expect(response.status).toBe(400);
    expect(body.message).toBe(MESSAGES.STACK_TAKEN.PROJECT_COMPLETED);
    expect(createStackTaken).not.toHaveBeenCalled();
    expect(checkProjectStatus).not.toHaveBeenCalled();
  });

  it.each(['BUSCANDO', 'EM_ANDAMENTO'])(
    'permite assumir stack vaga em projeto %s',
    async (status) => {
      findProject.mockResolvedValue({ id: payload.projectId, status });

      const { response } = await send();

      expect(response.status).toBe(201);
      expect(createStackTaken).toHaveBeenCalledWith({
        data: { userId: 'user-1', ...payload },
      });
      expect(checkProjectStatus).toHaveBeenCalledWith(payload.projectId);
    }
  );

  it('continua devolvendo 400 para projeto inexistente', async () => {
    findProject.mockResolvedValue(null);

    const { response, body } = await send();

    expect(response.status).toBe(400);
    expect(body.message).toBe(MESSAGES.PROJECT.NOT_FOUND);
    expect(createStackTaken).not.toHaveBeenCalled();
  });

  describe('a vaga precisa combinar com o projeto e a stack (#1047)', () => {
    const otherProjectId = 'cmproject000000000000000002';
    const otherStackId = 'cmstack00000000000000000002';

    beforeEach(() => {
      findProject.mockResolvedValue({
        id: payload.projectId,
        status: 'BUSCANDO',
      });
    });

    it('recusa vaga de outro projeto', async () => {
      (prisma.projectStack.findUnique as jest.Mock).mockResolvedValue({
        id: payload.projectStackId,
        projectId: otherProjectId,
        stackId: payload.stackId,
      });

      const { response, body } = await send();

      expect(response.status).toBe(400);
      expect(body.message).toBe(MESSAGES.STACK_TAKEN.PROJECT_STACK_MISMATCH);
      expect(createStackTaken).not.toHaveBeenCalled();
      expect(checkProjectStatus).not.toHaveBeenCalled();
    });

    it('recusa stack diferente da stack da vaga', async () => {
      const { response, body } = await send({
        ...payload,
        stackId: otherStackId,
      });

      expect(response.status).toBe(400);
      expect(body.message).toBe(MESSAGES.STACK_TAKEN.STACK_MISMATCH);
      expect(createStackTaken).not.toHaveBeenCalled();
    });

    it('o ADMIN também não designa vaga de outro projeto', async () => {
      (checkAuth as jest.Mock).mockResolvedValue({
        authorized: true,
        session: { user: { id: 'admin-1', role: 'ADMIN' } },
      });
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        isActive: true,
      });
      (prisma.projectStack.findUnique as jest.Mock).mockResolvedValue({
        id: payload.projectStackId,
        projectId: otherProjectId,
        stackId: payload.stackId,
      });

      const { response, body } = await send({
        ...payload,
        userId: 'cmassignee00000000000000001',
      });

      expect(response.status).toBe(400);
      expect(body.message).toBe(MESSAGES.STACK_TAKEN.PROJECT_STACK_MISMATCH);
      expect(createStackTaken).not.toHaveBeenCalled();
    });

    it('o ADMIN também não designa stack diferente da vaga', async () => {
      (checkAuth as jest.Mock).mockResolvedValue({
        authorized: true,
        session: { user: { id: 'admin-1', role: 'ADMIN' } },
      });
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        isActive: true,
      });

      const { response, body } = await send({
        ...payload,
        stackId: otherStackId,
        userId: 'cmassignee00000000000000001',
      });

      expect(response.status).toBe(400);
      expect(body.message).toBe(MESSAGES.STACK_TAKEN.STACK_MISMATCH);
      expect(createStackTaken).not.toHaveBeenCalled();
    });
  });

  describe('designação pelo ADMIN (#1010)', () => {
    const assigneeId = 'cmassignee00000000000000001';

    function loginAs(role: 'ADMIN' | 'USER') {
      (checkAuth as jest.Mock).mockResolvedValue({
        authorized: true,
        session: { user: { id: 'admin-1', role } },
      });
    }

    beforeEach(() => {
      findProject.mockResolvedValue({
        id: payload.projectId,
        status: 'EM_ANDAMENTO',
      });
      (prisma.user.findUnique as jest.Mock).mockResolvedValue({
        isActive: true,
      });
    });

    it('o ADMIN designa a stack a outra pessoa ativa', async () => {
      loginAs('ADMIN');

      const { response, body } = await send({
        ...payload,
        userId: assigneeId,
      });

      expect(response.status).toBe(201);
      expect(body.message).toBe(MESSAGES.STACK_TAKEN.ASSIGNED);
      expect(createStackTaken).toHaveBeenCalledWith({
        data: { userId: assigneeId, ...payload },
      });
      expect(checkProjectStatus).toHaveBeenCalledWith(payload.projectId);
    });

    it('quem não é ADMIN não designa outra pessoa', async () => {
      loginAs('USER');

      const { response, body } = await send({
        ...payload,
        userId: assigneeId,
      });

      expect(response.status).toBe(403);
      expect(body.errors).toEqual([MESSAGES.STACK_TAKEN.ASSIGN_ADMIN_ONLY]);
      expect(createStackTaken).not.toHaveBeenCalled();
    });

    it('enviar o próprio id continua sendo assumir a stack', async () => {
      (checkAuth as jest.Mock).mockResolvedValue({
        authorized: true,
        session: { user: { id: assigneeId, role: 'USER' } },
      });

      const { response, body } = await send({
        ...payload,
        userId: assigneeId,
      });

      expect(response.status).toBe(201);
      expect(body.message).toBe(MESSAGES.STACK_TAKEN.CREATED);
      expect(prisma.user.findUnique).not.toHaveBeenCalled();
    });

    it.each([
      ['inexistente', null],
      ['com a conta desativada', { isActive: false }],
    ])('recusa pessoa %s', async (_case, assignee) => {
      loginAs('ADMIN');
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(assignee);

      const { response, body } = await send({
        ...payload,
        userId: assigneeId,
      });

      expect(response.status).toBe(400);
      expect(body.message).toBe(MESSAGES.STACK_TAKEN.ASSIGNEE_UNAVAILABLE);
      expect(createStackTaken).not.toHaveBeenCalled();
    });

    it('o ADMIN também não designa em projeto concluído', async () => {
      loginAs('ADMIN');
      findProject.mockResolvedValue({
        id: payload.projectId,
        status: 'CONCLUIDO',
      });

      const { response, body } = await send({
        ...payload,
        userId: assigneeId,
      });

      expect(response.status).toBe(400);
      expect(body.message).toBe(MESSAGES.STACK_TAKEN.PROJECT_COMPLETED);
      expect(createStackTaken).not.toHaveBeenCalled();
    });

    it('o ADMIN também não designa stack ocupada', async () => {
      loginAs('ADMIN');
      (prisma.stackTaken.findFirst as jest.Mock).mockResolvedValue({
        id: 'taken-0',
      });

      const { response, body } = await send({
        ...payload,
        userId: assigneeId,
      });

      expect(response.status).toBe(400);
      expect(body.message).toBe(MESSAGES.STACK_TAKEN.ALREADY_TAKEN);
      expect(createStackTaken).not.toHaveBeenCalled();
    });
  });
});
