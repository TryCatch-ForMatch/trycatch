/**
 * @jest-environment node
 */

import { POST } from '@/app/api/invite/[id]/send/route';
import { checkAuth } from '@/lib/check-auth';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { NextRequest } from 'next/server';
// O `render` do React Email usa import dinâmico, que o Jest não roda sem
// flag experimental; o HTML do React basta para conferir o conteúdo.
import { renderToStaticMarkup } from 'react-dom/server';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    invite: {
      findUnique: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
    },
    inviteRequest: { findUnique: jest.fn() },
  },
}));

jest.mock('@/lib/check-auth', () => ({
  checkAuth: jest.fn(),
}));

jest.mock('@/lib/logger', () => ({
  logger: { info: jest.fn(), warn: jest.fn(), error: jest.fn() },
}));

const mockSend = jest.fn();
jest.mock('@/lib/mail/resend', () => ({
  getResend: () => ({ emails: { send: mockSend } }),
}));

const INVITE = {
  id: 'invite-1',
  email: 'ana@email.com',
  code: 'abc123def456',
  used: false,
  invitedBy: null as string | null,
  role: 'USER',
  sentAt: null,
};

function sentEmail() {
  return { html: renderToStaticMarkup(mockSend.mock.calls[0][0].react) };
}

function send(id = 'invite-1') {
  return POST({} as NextRequest, { params: Promise.resolve({ id }) });
}

const authorizeAdmin = () =>
  (checkAuth as jest.Mock).mockResolvedValue({
    authorized: true,
    session: { user: { id: 'admin-1', role: 'ADMIN' } },
  });

describe('POST /api/invite/[id]/send (#1178)', () => {
  const ORIGINAL_ENV = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = {
      ...ORIGINAL_ENV,
      NEXTAUTH_URL: 'https://www.trycatch.app.br',
    };
    authorizeAdmin();
    (prisma.invite.findUnique as jest.Mock).mockResolvedValue({ ...INVITE });
    (prisma.inviteRequest.findUnique as jest.Mock).mockResolvedValue({
      name: 'Ana Paula Souza',
    });
    (prisma.invite.update as jest.Mock).mockResolvedValue({
      id: 'invite-1',
      sentAt: new Date('2026-12-21T18:00:00Z'),
    });
    mockSend.mockResolvedValue({ data: { id: 'email-1' }, error: null });
  });

  afterAll(() => {
    process.env = ORIGINAL_ENV;
  });

  it('só ADMIN pode enviar', async () => {
    const forbidden = { status: 403 };
    (checkAuth as jest.Mock).mockResolvedValue({
      authorized: false,
      response: forbidden,
    });

    const response = await send();

    expect(checkAuth).toHaveBeenCalledWith({ requireAdmin: true });
    expect(response).toBe(forbidden);
    expect(mockSend).not.toHaveBeenCalled();
  });

  it('envia para o e-mail do convite e grava a data e o autor', async () => {
    const response = await send();
    const body = await response?.json();

    expect(response?.status).toBe(200);
    expect(mockSend).toHaveBeenCalledWith(
      expect.objectContaining({
        from: 'TryCatch <no-reply@trycatch.app.br>',
        to: 'ana@email.com',
        replyTo: 'contato@trycatch.app.br',
        subject: 'Seu acesso ao TryCatch foi aprovado 🐝',
      })
    );
    expect(prisma.invite.update).toHaveBeenCalledWith({
      where: { id: 'invite-1' },
      data: { sentAt: expect.any(Date) },
      select: { id: true, sentAt: true },
    });
    expect(prisma.invite.updateMany).toHaveBeenCalledWith({
      where: { id: 'invite-1', invitedBy: null },
      data: { invitedBy: 'admin-1' },
    });
    expect(body.data.sentAt).toBe('2026-12-21T18:00:00.000Z');
  });

  it('grava o autor só se ainda estiver vazio, com a condição no banco', async () => {
    // O `where` com `invitedBy: null` é conferido pelo banco na hora de
    // gravar: se outro ADMIN gravou o autor antes, nada muda.
    (prisma.invite.findUnique as jest.Mock).mockResolvedValue({
      ...INVITE,
      invitedBy: 'outro-admin',
    });

    await send();

    expect(prisma.invite.updateMany).toHaveBeenCalledWith({
      where: { id: 'invite-1', invitedBy: null },
      data: { invitedBy: 'admin-1' },
    });
    expect(prisma.invite.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: { sentAt: expect.any(Date) } })
    );
  });

  it('cumprimenta pelo primeiro nome de quem pediu o convite', async () => {
    await send();

    const { html } = sentEmail();
    expect(html).toContain('Olá, Ana!');
  });

  it('sem pedido de acesso, cumprimenta sem nome', async () => {
    (prisma.inviteRequest.findUnique as jest.Mock).mockResolvedValue(null);

    await send();

    const { html } = sentEmail();
    expect(html).toContain('Olá!');
    expect(html).not.toContain('Olá,');
  });

  it('convite inexistente responde 404', async () => {
    (prisma.invite.findUnique as jest.Mock).mockResolvedValue(null);

    const response = await send('nao-existe');

    expect(response?.status).toBe(404);
    expect(mockSend).not.toHaveBeenCalled();
  });

  it('convite usado responde 409 e não envia', async () => {
    (prisma.invite.findUnique as jest.Mock).mockResolvedValue({
      ...INVITE,
      used: true,
    });

    const response = await send();

    expect(response?.status).toBe(409);
    expect(mockSend).not.toHaveBeenCalled();
    expect(prisma.invite.update).not.toHaveBeenCalled();
  });

  it('falha devolvida pelo Resend responde 502 e não grava o envio', async () => {
    mockSend.mockResolvedValue({
      data: null,
      error: { name: 'rate_limit_exceeded', message: 'Too many requests' },
    });

    const response = await send();
    const body = await response?.json();

    expect(response?.status).toBe(502);
    expect(body.message).toMatch(/O convite continua criado/);
    expect(prisma.invite.update).not.toHaveBeenCalled();
    expect(prisma.invite.updateMany).not.toHaveBeenCalled();
  });

  it('erro lançado pelo Resend também responde 502', async () => {
    mockSend.mockRejectedValue(new Error('network down'));

    const response = await send();

    expect(response?.status).toBe(502);
    expect(prisma.invite.update).not.toHaveBeenCalled();
  });

  it('o código do convite nunca vai para o log', async () => {
    await send();
    mockSend.mockResolvedValue({
      data: null,
      error: { name: 'x', message: 'falhou' },
    });
    await send();

    const logged = JSON.stringify([
      (logger.info as jest.Mock).mock.calls,
      (logger.error as jest.Mock).mock.calls,
      (logger.warn as jest.Mock).mock.calls,
    ]);
    expect(logged).not.toContain(INVITE.code);
  });
});
