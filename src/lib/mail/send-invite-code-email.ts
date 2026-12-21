import { getResend } from '@/lib/mail/resend';
import {
  INVITE_CODE_EMAIL_SUBJECT,
  InviteCodeEmail,
} from '@/lib/mail/templates/invite-code';

export const INVITE_EMAIL_SENDER = 'TryCatch <no-reply@trycatch.app.br>';
export const INVITE_EMAIL_REPLY_TO = 'contato@trycatch.app.br';

/** O Resend recusou ou não conseguiu enviar o e-mail. */
export class InviteEmailError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InviteEmailError';
  }
}

type SendInviteCodeEmailParams = {
  email: string;
  code: string;
  role: string;
  /** Nome de quem pediu o convite, quando houver pedido. */
  name: string | null;
};

/** Primeiro nome, para a saudação ("Ana Paula Souza" → "Ana"). */
export function firstNameOf(name: string | null): string | null {
  const first = name?.trim().split(/\s+/)[0];
  return first || null;
}

/**
 * Envia o código de convite por e-mail (#1178). O botão leva ao cadastro já
 * preenchido (`/signup`, que valida o código ao criar a conta); o texto
 * alternativo leva a `/register`, onde se digita o código.
 *
 * O SDK do Resend não lança erro quando o envio falha: devolve `{ error }`.
 * Aqui a falha vira `InviteEmailError`, para a rota responder 502 sem
 * registrar o envio.
 */
export async function sendInviteCodeEmail({
  email,
  code,
  role,
  name,
}: SendInviteCodeEmailParams): Promise<void> {
  const appUrl = process.env.NEXTAUTH_URL;
  if (!appUrl) throw new Error('NEXTAUTH_URL is not defined');

  const signupUrl = new URL('/signup', appUrl);
  signupUrl.searchParams.set('email', email);
  signupUrl.searchParams.set('inviteCode', code);
  signupUrl.searchParams.set('role', role);

  const registerUrl = new URL('/register', appUrl).toString();

  let result: Awaited<
    ReturnType<ReturnType<typeof getResend>['emails']['send']>
  >;
  try {
    result = await getResend().emails.send({
      from: INVITE_EMAIL_SENDER,
      to: email,
      replyTo: INVITE_EMAIL_REPLY_TO,
      subject: INVITE_CODE_EMAIL_SUBJECT,
      react: InviteCodeEmail({
        firstName: firstNameOf(name),
        email,
        code,
        signupUrl: signupUrl.toString(),
        registerUrl,
      }),
    });
  } catch (error) {
    throw new InviteEmailError(
      error instanceof Error ? error.message : String(error)
    );
  }

  if (result.error) {
    throw new InviteEmailError(result.error.message);
  }
}
