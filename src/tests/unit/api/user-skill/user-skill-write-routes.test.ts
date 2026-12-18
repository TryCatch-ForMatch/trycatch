/**
 * @jest-environment node
 */

import { NextRequest } from 'next/server';
import { POST } from '@/app/api/user-skill/route';
import { DELETE } from '@/app/api/user-skill/[id]/route';
import { checkAuth } from '@/lib/check-auth';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: { findUnique: jest.fn() },
    skill: { findUnique: jest.fn() },
    userSkill: {
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
    },
  },
}));
jest.mock('@/lib/check-auth', () => ({ checkAuth: jest.fn() }));
jest.mock('@/lib/logger', () => ({ logger: { error: jest.fn() } }));

const userFindUnique = prisma.user.findUnique as jest.Mock;
const skillFindUnique = prisma.skill.findUnique as jest.Mock;
const userSkillFindFirst = prisma.userSkill.findFirst as jest.Mock;
const userSkillFindUnique = prisma.userSkill.findUnique as jest.Mock;
const userSkillCreate = prisma.userSkill.create as jest.Mock;
const userSkillDelete = prisma.userSkill.delete as jest.Mock;

const loginAs = (id: string, role = 'USER') =>
  (checkAuth as jest.Mock).mockResolvedValue({
    authorized: true,
    session: { user: { id, role } },
  });

const postRequest = (body: unknown) =>
  ({ json: async () => body }) as unknown as NextRequest;

const deleteContext = (id: string) => ({ params: Promise.resolve({ id }) });

beforeEach(() => {
  jest.clearAllMocks();
  loginAs('user-1');
  userFindUnique.mockImplementation(({ where }) =>
    Promise.resolve({ id: where.id })
  );
  skillFindUnique.mockResolvedValue({ id: 'skill-1' });
  userSkillFindFirst.mockResolvedValue(null);
  userSkillCreate.mockImplementation(({ data }) =>
    Promise.resolve({ id: 'us-new', ...data })
  );
  userSkillDelete.mockResolvedValue({});
});

describe('POST /api/user-skill', () => {
  it('sem userId, grava a skill para quem está logado', async () => {
    const response = await POST(postRequest({ skillId: 'skill-1' }));

    expect(response.status).toBe(201);
    expect(userSkillCreate).toHaveBeenCalledWith({
      data: { userId: 'user-1', skillId: 'skill-1' },
    });
  });

  it('aceita o próprio userId', async () => {
    const response = await POST(
      postRequest({ userId: 'user-1', skillId: 'skill-1' })
    );

    expect(response.status).toBe(201);
  });

  it('recusa com 403 o userId de outra pessoa', async () => {
    const response = await POST(
      postRequest({ userId: 'user-2', skillId: 'skill-1' })
    );

    expect(response.status).toBe(403);
    expect(userSkillCreate).not.toHaveBeenCalled();
  });

  it('o ADMIN grava para outra pessoa', async () => {
    loginAs('admin-1', 'ADMIN');

    const response = await POST(
      postRequest({ userId: 'user-2', skillId: 'skill-1' })
    );

    expect(response.status).toBe(201);
    expect(userSkillCreate).toHaveBeenCalledWith({
      data: { userId: 'user-2', skillId: 'skill-1' },
    });
  });
});

describe('DELETE /api/user-skill/[id]', () => {
  beforeEach(() => {
    userSkillFindUnique.mockResolvedValue({
      id: 'us-1',
      userId: 'user-1',
      skillId: 'skill-1',
    });
  });

  it('a própria pessoa apaga a sua skill', async () => {
    const response = await DELETE({} as NextRequest, deleteContext('us-1'));

    expect(response.status).toBe(200);
    expect(userSkillDelete).toHaveBeenCalledWith({ where: { id: 'us-1' } });
  });

  it('outra pessoa recebe 403', async () => {
    loginAs('user-2');

    const response = await DELETE({} as NextRequest, deleteContext('us-1'));

    expect(response.status).toBe(403);
    expect(userSkillDelete).not.toHaveBeenCalled();
  });

  it('o ADMIN apaga a skill de qualquer pessoa', async () => {
    loginAs('admin-1', 'ADMIN');

    const response = await DELETE({} as NextRequest, deleteContext('us-1'));

    expect(response.status).toBe(200);
    expect(userSkillDelete).toHaveBeenCalledWith({ where: { id: 'us-1' } });
  });
});
