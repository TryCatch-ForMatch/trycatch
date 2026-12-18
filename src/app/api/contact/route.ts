import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import type { CreateEmailOptions } from 'resend';
import { z } from 'zod';
import { logger } from '@/lib/logger';
import { CONTACT_LIMITS } from '@/constants/contact';

// O tamanho do e-mail é conferido antes da expressão do Zod, para uma entrada
// longa não deixar a validação lenta (#1085).
const emailSchema = z.email();

function isValidEmail(email: unknown): email is string {
  return (
    typeof email === 'string' &&
    email.length <= CONTACT_LIMITS.email &&
    emailSchema.safeParse(email).success
  );
}

const contactSchema = z.object({
  name: z.string().trim().min(1).max(CONTACT_LIMITS.name),
  // O assunto vai no cabeçalho do e-mail: quebras de linha viram espaço.
  subject: z
    .string()
    .trim()
    .min(1)
    .max(CONTACT_LIMITS.subject)
    .transform((value) => value.replace(/[\r\n]+/g, ' ')),
  message: z.string().trim().min(1).max(CONTACT_LIMITS.message),
  email: z.unknown().optional(),
});

// O que a pessoa digita entra no HTML do e-mail como texto, nunca como HTML.
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function POST(request: NextRequest) {
  try {
    if (!process.env.RESEND_API_KEY) {
      logger.warn('RESEND_API_KEY is not defined', 'POST /api/contact');
      return NextResponse.json(
        { error: 'Envio de e-mail indisponível' },
        { status: 503 }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Dados inválidos' }, { status: 400 });
    }

    const parsed = contactSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: 'Dados inválidos' }, { status: 400 });
    }

    const { name, subject, message, email } = parsed.data;
    const validEmail = isValidEmail(email) ? email : undefined;

    const resend = new Resend(process.env.RESEND_API_KEY);

    const emailOptions: CreateEmailOptions = {
      from: 'TryCatch <no-reply@trycatch.app.br>',
      to: [process.env.CONTACT_SENDER_EMAIL as string],
      subject: `[Contato] ${subject}`,
      html: `
        <strong>Nome:</strong> ${escapeHtml(name)}<br/>
        ${validEmail ? `<strong>E-mail:</strong> ${escapeHtml(validEmail)}<br/><br/>` : ''}
        <strong>Mensagem:</strong><br/>
        ${escapeHtml(message).replace(/\r\n|\r|\n/g, '<br/>')}
      `,
    };

    // replyTo só quando o e-mail é válido
    if (validEmail) {
      emailOptions.replyTo = validEmail;
    }

    const result = await resend.emails.send(emailOptions);

    if (result.error) {
      logger.error('Resend error:', 'POST /api/contact', {
        error:
          result.error instanceof Error
            ? result.error.message
            : String(result.error),
      });
      return NextResponse.json(
        { error: 'Erro ao enviar e-mail' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error('Contact API error:', 'POST /api/contact', {
      error: error instanceof Error ? error.message : String(error),
    });
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
