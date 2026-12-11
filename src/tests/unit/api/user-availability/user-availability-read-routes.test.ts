/**
 * @jest-environment node
 */

import { NextRequest } from 'next/server';
import { GET as GET_BY_ID } from '@/app/api/user-availability/[id]/route';
import { GET as GET_ALL } from '@/app/api/user-availability/route';
import { checkAuth } from '@/lib/check-auth';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    userAvailability: { findMany: jest.fn(), findUnique: jest.fn() },
  },
}));
jest.mock('@/lib/check-auth', () => ({ checkAuth: jest.fn() }));
jest.mock('@/lib/logger', () => ({ logger: { error: jest.fn() } }));

const findMany = prisma.userAvailability.findMany as jest.Mock;
const findUnique = prisma.userAvailability.findUnique as jest.Mock;

// Campos pessoais que só aparecem por escolha da pessoa, no portfólio.
const PRIVATE_FIELDS = ['email', 'github', 'linkedin', 'bio'];

beforeEach(() => {
  jest.clearAllMocks();
  (checkAuth as jest.Mock).mockResolvedValue({
    authorized: true,
    session: { user: { id: 'user-1', role: 'USER' } },
  });
  findMany.mockResolvedValue([]);
  findUnique.mockResolvedValue({ id: 'availability-1' });
});

function expectOnlyPublicFields(userSelect: Record<string, unknown>) {
  expect(userSelect).toMatchObject({ id: true, name: true, avatar: true });
  expect(userSelect.skills).toBeDefined();
  for (const field of PRIVATE_FIELDS) {
    expect(userSelect).not.toHaveProperty(field);
  }
}

describe('GET /api/user-availability', () => {
  it('lista as pessoas sem e-mail, redes nem bio', async () => {
    await GET_ALL();

    const { include } = findMany.mock.calls[0][0];
    expectOnlyPublicFields(include.user.select);
  });
});

describe('GET /api/user-availability/[id]', () => {
  it('mostra a pessoa sem e-mail, redes nem bio', async () => {
    const context = {
      params: Promise.resolve({ id: 'availability-1234567890123' }),
    };

    await GET_BY_ID({} as NextRequest, context);

    const { include } = findUnique.mock.calls[0][0];
    expectOnlyPublicFields(include.user.select);
    expect(include.user).not.toHaveProperty('include');
  });
});
