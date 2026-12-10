/**
 * @jest-environment node
 */

import { v2 as cloudinary } from 'cloudinary';
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/upload/avatar/route';
import { MESSAGES } from '@/constants/messages';
import { checkAuth } from '@/lib/check-auth';
import { prisma } from '@/lib/prisma';

jest.mock('cloudinary', () => ({
  v2: {
    config: jest.fn(),
    uploader: { upload_stream: jest.fn() },
  },
}));

jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: { findUnique: jest.fn() },
  },
}));

jest.mock('@/lib/check-auth', () => ({
  checkAuth: jest.fn(),
}));

jest.mock('@/lib/logger', () => ({
  logger: { error: jest.fn() },
}));

const uploadStream = cloudinary.uploader.upload_stream as jest.Mock;
const findUser = prisma.user.findUnique as jest.Mock;

const loggedUserId = 'user-12345678901234567890';
const otherUserId = 'user-09876543210987654321';
const AVATAR_URL = 'https://res.cloudinary.com/demo/image/upload/avatar.png';

function loginAs(role: 'ADMIN' | 'USER' | 'MENTOR') {
  (checkAuth as jest.Mock).mockResolvedValue({
    authorized: true,
    session: { user: { id: loggedUserId, role } },
  });
}

function createRequest(userId?: string) {
  const formData = new FormData();
  formData.append(
    'file',
    new File(['avatar'], 'avatar.png', { type: 'image/png' })
  );
  if (userId) formData.append('userId', userId);

  return { formData: async () => formData } as unknown as NextRequest;
}

async function sendAvatar(userId?: string) {
  const response = await POST(createRequest(userId));
  if (!response) throw new Error('A rota não devolveu resposta');
  return response;
}

const uploadedPublicId = () => uploadStream.mock.calls[0][0].public_id;

describe('POST /api/upload/avatar', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    uploadStream.mockImplementation((_options, callback) => ({
      end: () => callback(undefined, { secure_url: AVATAR_URL }),
    }));
  });

  it('salva o avatar da própria pessoa quando não recebe userId', async () => {
    loginAs('USER');

    const response = await sendAvatar();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.data).toEqual({ url: AVATAR_URL });
    expect(uploadedPublicId()).toBe(loggedUserId);
    expect(findUser).not.toHaveBeenCalled();
  });

  it('recorta no rosto com menos zoom, para mostrar mais da foto', async () => {
    loginAs('USER');

    await sendAvatar();

    expect(uploadStream.mock.calls[0][0].transformation).toEqual([
      {
        width: 300,
        height: 300,
        crop: 'thumb',
        gravity: 'face',
        zoom: 0.6,
      },
    ]);
  });

  it('aceita o próprio id enviado como userId', async () => {
    loginAs('USER');

    const response = await sendAvatar(loggedUserId);

    expect(response.status).toBe(200);
    expect(uploadedPublicId()).toBe(loggedUserId);
  });

  it('permite ao admin enviar o avatar de outra pessoa', async () => {
    loginAs('ADMIN');
    findUser.mockResolvedValue({ id: otherUserId });

    const response = await sendAvatar(otherUserId);

    expect(response.status).toBe(200);
    expect(uploadedPublicId()).toBe(otherUserId);
  });

  it.each(['USER', 'MENTOR'] as const)(
    'recusa com 403 quando %s envia o avatar de outra pessoa',
    async (role) => {
      loginAs(role);

      const response = await sendAvatar(otherUserId);
      const body = await response.json();

      expect(response.status).toBe(403);
      expect(body.message).toBe(MESSAGES.AUTH.UNAUTHORIZED);
      expect(uploadStream).not.toHaveBeenCalled();
    }
  );

  it('retorna 404 quando o admin envia para um usuário que não existe', async () => {
    loginAs('ADMIN');
    findUser.mockResolvedValue(null);

    const response = await sendAvatar(otherUserId);
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.message).toBe(MESSAGES.USER.NOT_FOUND);
    expect(uploadStream).not.toHaveBeenCalled();
  });
});
