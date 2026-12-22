import { z } from 'zod';

export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 30;

/** Nomes que colidem com rotas fixas de `/api/portfolio/`. */
const RESERVED_USERNAMES = new Set(['me', 'summary']);

export const USERNAME_MESSAGES = {
  MIN: `Use pelo menos ${USERNAME_MIN_LENGTH} caracteres.`,
  MAX: `Use no máximo ${USERNAME_MAX_LENGTH} caracteres.`,
  FORMAT:
    'Use só letras minúsculas sem acento, números e hífens simples entre eles.',
  RESERVED: 'Este nome de usuário é reservado. Escolha outro.',
} as const;

/** Regra do `username` escolhido pela pessoa (#618). */
export const usernameSchema = z
  .string()
  .trim()
  .min(USERNAME_MIN_LENGTH, USERNAME_MESSAGES.MIN)
  .max(USERNAME_MAX_LENGTH, USERNAME_MESSAGES.MAX)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, USERNAME_MESSAGES.FORMAT)
  .refine((value) => !RESERVED_USERNAMES.has(value), {
    message: USERNAME_MESSAGES.RESERVED,
  });

/**
 * Regra do formulário: o nome atual passa sempre, porque nomes gerados no
 * cadastro podem ser maiores ou menores que o limite e não devem impedir a
 * pessoa de salvar os outros campos.
 */
export function editableUsernameSchema(currentUsername: string) {
  return z
    .string()
    .trim()
    .superRefine((value, ctx) => {
      if (value === currentUsername) return;

      const result = usernameSchema.safeParse(value);
      if (!result.success) {
        ctx.addIssue({
          code: 'custom',
          message: result.error.issues[0].message,
        });
      }
    });
}
