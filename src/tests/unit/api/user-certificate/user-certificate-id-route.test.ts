/**
 * @jest-environment node
 */

import { NextRequest } from 'next/server';
import { PUT } from '@/app/api/user-certificate/[id]/route';
import { checkAuth } from '@/lib/check-auth';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    userCertificate: { findUnique: jest.fn(), update: jest.fn() },
  },
}));

jest.mock('@/lib/check-auth', () => ({
  checkAuth: jest.fn(),
}));

const findCertificate = prisma.userCertificate.findUnique as jest.Mock;
const updateCertificate = prisma.userCertificate.update as jest.Mock;

function loginAs(id: string, role: 'ADMIN' | 'USER' = 'USER') {
  (checkAuth as jest.Mock).mockResolvedValue({
    authorized: true,
    session: { user: { id, role } },
  });
}

async function sendUpdate(body: unknown) {
  const request = { json: async () => body } as unknown as NextRequest;
  const response = await PUT(request, {
    params: Promise.resolve({ id: 'c1' }),
  });
  if (!response) throw new Error('A rota não devolveu resposta');
  return response;
}

describe('PUT /api/user-certificate/[id]', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    findCertificate.mockResolvedValue({ id: 'c1', userId: 'user-1' });
    updateCertificate.mockImplementation(({ data }) => ({ id: 'c1', ...data }));
  });

  it('apaga link e descrição quando recebe null', async () => {
    loginAs('user-1');

    const response = await sendUpdate({
      title: 'React',
      issuer: 'Alura',
      date: '02/2025',
      url: null,
      description: null,
    });

    expect(response.status).toBe(200);
    expect(updateCertificate).toHaveBeenCalledWith({
      where: { id: 'c1' },
      data: {
        title: 'React',
        issuer: 'Alura',
        date: '02/2025',
        url: null,
        description: null,
      },
    });
  });

  it('recusa link inválido', async () => {
    loginAs('user-1');

    const response = await sendUpdate({ url: 'não é link' });

    expect(response.status).toBe(400);
    expect(updateCertificate).not.toHaveBeenCalled();
  });

  it('não deixa editar o certificado de outra pessoa', async () => {
    loginAs('user-2');

    const response = await sendUpdate({ title: 'Outro' });

    expect(response.status).toBe(403);
    expect(updateCertificate).not.toHaveBeenCalled();
  });

  it('deixa o ADMIN editar o certificado de outra pessoa', async () => {
    loginAs('admin-1', 'ADMIN');

    const response = await sendUpdate({ title: 'Corrigido' });

    expect(response.status).toBe(200);
  });
});
