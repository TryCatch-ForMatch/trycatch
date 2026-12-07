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
});
