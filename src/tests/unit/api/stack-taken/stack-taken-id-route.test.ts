/**
 * @jest-environment node
 */

import { NextRequest } from 'next/server';
import { DELETE, GET, PUT } from '@/app/api/stack-taken/[id]/route';
import { MESSAGES } from '@/constants/messages';
import { checkAuth } from '@/lib/check-auth';
import { checkProjectStatus } from '@/lib/check-project-status';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    stackTaken: {
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  },
}));

jest.mock('@/lib/check-auth', () => ({ checkAuth: jest.fn() }));
jest.mock('@/lib/check-project-status', () => ({
  checkProjectStatus: jest.fn(),
}));
jest.mock('@/lib/logger', () => ({
  logger: { info: jest.fn(), error: jest.fn() },
}));

const findStackTaken = prisma.stackTaken.findUnique as jest.Mock;
const updateStackTaken = prisma.stackTaken.update as jest.Mock;
const deleteStackTaken = prisma.stackTaken.delete as jest.Mock;

const context = { params: Promise.resolve({ id: 'taken-1' }) };
const changes = { projectStackId: 'project-stack-2', stackId: 'stack-2' };

function stackTaken(status: string, userId = 'user-1') {
  return {
    id: 'taken-1',
    userId,
    projectId: 'project-1',
    project: { status },
  };
}

function authorize(userId = 'user-1', role = 'USER') {
  (checkAuth as jest.Mock).mockResolvedValue({
    authorized: true,
    session: { user: { id: userId, role } },
  });
}

async function put() {
  const request = { json: async () => changes } as unknown as NextRequest;
  const response = (await PUT(request, context)) as Response;
  return { response, body: await response.json() };
}

async function remove() {
  const request = {} as NextRequest;
  const response = (await DELETE(request, context)) as Response;
  return { response, body: await response.json() };
}

beforeEach(() => {
  jest.clearAllMocks();
  authorize();
  updateStackTaken.mockResolvedValue({ id: 'taken-1', ...changes });
  deleteStackTaken.mockResolvedValue({ id: 'taken-1' });
});

describe('PUT /api/stack-taken/[id]', () => {
  it('busca o status do projeto junto com a stack assumida', async () => {
    findStackTaken.mockResolvedValue(stackTaken('EM_ANDAMENTO'));

    await put();

    expect(findStackTaken).toHaveBeenCalledWith({
      where: { id: 'taken-1' },
      include: { project: { select: { status: true } } },
    });
  });

  it.each([
    ['a própria pessoa', 'user-1', 'USER'],
    ['o admin', 'admin-1', 'ADMIN'],
  ])(
    'recusa trocar stack em projeto concluído, mesmo para %s',
    async (_who, userId, role) => {
      authorize(userId, role);
      findStackTaken.mockResolvedValue(stackTaken('CONCLUIDO'));

      const { response, body } = await put();

      expect(response.status).toBe(400);
      expect(body.message).toBe(MESSAGES.STACK_TAKEN.PROJECT_COMPLETED);
      expect(updateStackTaken).not.toHaveBeenCalled();
      expect(checkProjectStatus).not.toHaveBeenCalled();
    }
  );

  it('permite trocar stack em projeto em andamento', async () => {
    findStackTaken.mockResolvedValue(stackTaken('EM_ANDAMENTO'));

    const { response } = await put();

    expect(response.status).toBe(200);
    expect(updateStackTaken).toHaveBeenCalledWith({
      where: { id: 'taken-1' },
      data: changes,
    });
    expect(checkProjectStatus).toHaveBeenCalledWith('project-1');
  });

  it('responde 403 a outra pessoa antes de olhar o status do projeto', async () => {
    authorize('user-2');
    findStackTaken.mockResolvedValue(stackTaken('CONCLUIDO'));

    const { response } = await put();

    expect(response.status).toBe(403);
    expect(updateStackTaken).not.toHaveBeenCalled();
  });
});

describe('DELETE /api/stack-taken/[id]', () => {
  it.each([
    ['a própria pessoa', 'user-1', 'USER'],
    ['o admin', 'admin-1', 'ADMIN'],
  ])(
    'recusa deixar stack em projeto concluído, mesmo para %s',
    async (_who, userId, role) => {
      authorize(userId, role);
      findStackTaken.mockResolvedValue(stackTaken('CONCLUIDO'));

      const { response, body } = await remove();

      expect(response.status).toBe(400);
      expect(body.message).toBe(MESSAGES.STACK_TAKEN.PROJECT_COMPLETED);
      expect(deleteStackTaken).not.toHaveBeenCalled();
      expect(checkProjectStatus).not.toHaveBeenCalled();
    }
  );

  it.each(['BUSCANDO', 'EM_ANDAMENTO'])(
    'permite deixar stack em projeto %s',
    async (status) => {
      findStackTaken.mockResolvedValue(stackTaken(status));

      const { response, body } = await remove();

      expect(response.status).toBe(200);
      expect(body.message).toBe(MESSAGES.STACK_TAKEN.DELETED);
      expect(deleteStackTaken).toHaveBeenCalledWith({
        where: { id: 'taken-1' },
      });
      expect(checkProjectStatus).toHaveBeenCalledWith('project-1');
    }
  );

  it('responde 404 quando a stack assumida não existe', async () => {
    findStackTaken.mockResolvedValue(null);

    const { response } = await remove();

    expect(response.status).toBe(404);
    expect(deleteStackTaken).not.toHaveBeenCalled();
  });
});

describe('GET /api/stack-taken/[id]', () => {
  it('devolve de quem assumiu só nome e avatar, sem e-mail', async () => {
    findStackTaken.mockResolvedValue({ id: 'taken-1' });

    const response = (await GET({} as NextRequest, context)) as Response;

    expect(response.status).toBe(200);
    const { include } = findStackTaken.mock.calls[0][0];
    expect(include.user).toEqual({
      select: { id: true, name: true, avatar: true },
    });
  });
});
