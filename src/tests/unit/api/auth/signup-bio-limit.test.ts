/**
 * @jest-environment node
 */

import { POST } from '@/app/api/auth/signup/route';
import { prisma } from '@/lib/prisma';
import { NextRequest } from 'next/server';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    invite: {
      findFirst: jest.fn(),
      update: jest.fn(),
    },
    user: {
      create: jest.fn(),
      findUnique: jest.fn(),
    },
  },
}));

jest.mock('@/lib/logger', () => ({
  logger: {
    error: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
  },
}));

const createRequest = (body: unknown) =>
  ({
    json: async () => body,
  }) as unknown as NextRequest;

const validPayload = {
  name: 'Usuário TryCatch',
  email: 'user@trycatch.dev',
  password: 'secret123',
  linkedin: '',
  github: '',
  inviteCode: 'invite-code',
};

describe('POST /api/auth/signup com bio acima de 500 caracteres (#1176)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('retorna 400 quando a bio tem 501 caracteres e não grava usuário', async () => {
    const response = await POST(
      createRequest({ ...validPayload, bio: 'a'.repeat(501) })
    );
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(prisma.user.create).not.toHaveBeenCalled();
  });
});
