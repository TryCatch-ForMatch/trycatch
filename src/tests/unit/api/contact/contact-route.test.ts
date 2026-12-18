/**
 * @jest-environment node
 */

import { NextRequest } from 'next/server';

const send = jest.fn();

jest.mock('resend', () => ({
  Resend: jest.fn().mockImplementation(() => ({ emails: { send } })),
}));
jest.mock('@/lib/logger', () => ({
  logger: { error: jest.fn(), warn: jest.fn() },
}));

import { POST } from '@/app/api/contact/route';
import { CONTACT_LIMITS } from '@/constants/contact';

const request = (body: unknown) =>
  ({ json: async () => body }) as unknown as NextRequest;

const baseBody = {
  name: 'Pessoa Teste',
  subject: 'Dúvida',
  message: 'Olá!',
};

const sentOptions = () => send.mock.calls[0][0];

beforeAll(() => {
  process.env.RESEND_API_KEY = 'teste';
  process.env.CONTACT_SENDER_EMAIL = 'contato@exemplo.com';
});

beforeEach(() => {
  send.mockReset();
  send.mockResolvedValue({ data: { id: 'email-1' }, error: null });
});

describe('POST /api/contact — validação do e-mail (#1085)', () => {
  it('usa o e-mail válido como "responder para"', async () => {
    const response = await POST(
      request({ ...baseBody, email: 'pessoa@exemplo.com' })
    );

    expect(response.status).toBe(200);
    expect(sentOptions().replyTo).toBe('pessoa@exemplo.com');
  });

  it.each(['sem-arroba', 'a@b', 'pessoa @exemplo.com', 123])(
    'envia sem "responder para" quando o e-mail %p é inválido',
    async (email) => {
      const response = await POST(request({ ...baseBody, email }));

      expect(response.status).toBe(200);
      expect(sentOptions()).not.toHaveProperty('replyTo');
    }
  );

  it('recusa como "responder para" um e-mail com mais de 254 caracteres', async () => {
    const email = `${'a'.repeat(64)}@${'b'.repeat(190)}.com`;
    expect(email.length).toBeGreaterThan(254);

    const response = await POST(request({ ...baseBody, email }));

    expect(response.status).toBe(200);
    expect(sentOptions()).not.toHaveProperty('replyTo');
  });

  it('valida rápido uma entrada longa e malformada', async () => {
    const email = `a@${'a.'.repeat(20_000)}@`;

    const start = Date.now();
    const response = await POST(request({ ...baseBody, email }));

    expect(Date.now() - start).toBeLessThan(500);
    expect(response.status).toBe(200);
    expect(sentOptions()).not.toHaveProperty('replyTo');
  });
});

describe('POST /api/contact — conteúdo e limites', () => {
  it('coloca no e-mail o texto digitado como texto, não como HTML', async () => {
    await POST(
      request({
        name: '<b>Pessoa</b>',
        email: 'pessoa@exemplo.com',
        subject: 'Dúvida',
        message: 'Linha 1 & "aspas"\n<i>Linha 2</i>',
      })
    );

    const { html } = sentOptions();
    expect(html).toContain('&lt;b&gt;Pessoa&lt;/b&gt;');
    expect(html).toContain(
      'Linha 1 &amp; &quot;aspas&quot;<br/>&lt;i&gt;Linha 2&lt;/i&gt;'
    );
    expect(html).not.toContain('<b>Pessoa');
    expect(html).not.toContain('<i>');
  });

  it.each([
    ['\\n', 'a\nb'],
    ['\\r\\n', 'a\r\nb'],
    ['\\r', 'a\rb'],
  ])('mantém a quebra de linha %s da mensagem', async (_quebra, message) => {
    await POST(request({ ...baseBody, message }));

    expect(sentOptions().html).toContain('a<br/>b');
  });

  it('responde 400 quando o corpo não é JSON', async () => {
    const response = await POST({
      json: async () => {
        throw new SyntaxError('Unexpected token');
      },
    } as unknown as NextRequest);

    expect(response.status).toBe(400);
    expect(send).not.toHaveBeenCalled();
  });

  it('não mostra no corpo um e-mail inválido', async () => {
    await POST(request({ ...baseBody, email: '<b>não</b>' }));

    expect(sentOptions().html).not.toContain('E-mail:');
  });

  it('troca quebras de linha do assunto por espaço', async () => {
    await POST(request({ ...baseBody, subject: 'Linha 1\r\nLinha 2' }));

    expect(sentOptions().subject).toBe('[Contato] Linha 1 Linha 2');
  });

  it.each([
    ['nome', { name: 'a'.repeat(CONTACT_LIMITS.name + 1) }],
    ['assunto', { subject: 'a'.repeat(CONTACT_LIMITS.subject + 1) }],
    ['mensagem', { message: 'a'.repeat(CONTACT_LIMITS.message + 1) }],
  ])('recusa %s acima do limite', async (_campo, override) => {
    const response = await POST(request({ ...baseBody, ...override }));

    expect(response.status).toBe(400);
    expect(send).not.toHaveBeenCalled();
  });

  it.each([
    ['nome vazio', { name: '   ' }],
    ['sem assunto', { subject: undefined }],
    ['mensagem que não é texto', { message: 42 }],
  ])('recusa %s', async (_caso, override) => {
    const response = await POST(request({ ...baseBody, ...override }));

    expect(response.status).toBe(400);
    expect(send).not.toHaveBeenCalled();
  });

  it('aceita os campos no tamanho máximo', async () => {
    const response = await POST(
      request({
        name: 'a'.repeat(CONTACT_LIMITS.name),
        subject: 'a'.repeat(CONTACT_LIMITS.subject),
        message: 'a'.repeat(CONTACT_LIMITS.message),
      })
    );

    expect(response.status).toBe(200);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('responde 503 sem enviar quando falta a chave do Resend', async () => {
    const key = process.env.RESEND_API_KEY;
    delete process.env.RESEND_API_KEY;

    try {
      const response = await POST(request(baseBody));

      expect(response.status).toBe(503);
      expect(send).not.toHaveBeenCalled();
    } finally {
      process.env.RESEND_API_KEY = key;
    }
  });
});
