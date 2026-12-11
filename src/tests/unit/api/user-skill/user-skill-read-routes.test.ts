/**
 * @jest-environment node
 */

import { NextRequest } from 'next/server';
import { GET as GET_BY_QUERY } from '@/app/api/user-skill/[id]/route';
import { GET as GET_ALL } from '@/app/api/user-skill/route';
import { checkAuth } from '@/lib/check-auth';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: { userSkill: { findMany: jest.fn() } },
}));
jest.mock('@/lib/check-auth', () => ({ checkAuth: jest.fn() }));
jest.mock('@/lib/logger', () => ({ logger: { error: jest.fn() } }));

const findMany = prisma.userSkill.findMany as jest.Mock;
const PUBLIC_USER = { select: { id: true, name: true, avatar: true } };

const request = (query: string) =>
  ({ url: `http://localhost/api/user-skill/x?${query}` }) as NextRequest;

beforeEach(() => {
  jest.clearAllMocks();
  (checkAuth as jest.Mock).mockResolvedValue({
    authorized: true,
    session: { user: { id: 'user-1', role: 'USER' } },
  });
  findMany.mockResolvedValue([]);
});

describe('GET /api/user-skill/[id]', () => {
  it('exige login (antes, a rota era pública)', async () => {
    const denied = new Response(null, { status: 401 });
    (checkAuth as jest.Mock).mockResolvedValue({
      authorized: false,
      response: denied,
    });

    const response = await GET_BY_QUERY(request('skillId=skill-1'));

    expect(response).toBe(denied);
    expect(findMany).not.toHaveBeenCalled();
  });

  it('lista quem tem a skill só com nome e avatar, sem e-mail', async () => {
    await GET_BY_QUERY(request('skillId=skill-1'));

    expect(findMany).toHaveBeenCalledWith({
      where: { skillId: 'skill-1' },
      include: { user: PUBLIC_USER },
    });
  });
});

describe('GET /api/user-skill', () => {
  it('lista os vínculos só com nome e avatar de cada pessoa', async () => {
    await GET_ALL();

    expect(findMany).toHaveBeenCalledWith({
      include: { user: PUBLIC_USER, skill: true },
    });
  });
});
