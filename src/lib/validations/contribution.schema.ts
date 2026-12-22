import { z } from 'zod';

/** Tamanho máximo do texto da contribuição no projeto (#1189). */
export const CONTRIBUTION_MAX_LENGTH = 400;

export const CONTRIBUTION_MESSAGES = {
  MAX: `Use no máximo ${CONTRIBUTION_MAX_LENGTH} caracteres.`,
  CONTROL: 'O texto tem caracteres que não são aceitos.',
} as const;

/**
 * Texto da contribuição: escrito pela própria pessoa, sobre o que ela fez no
 * projeto. Texto simples, sem espaços nas pontas, até 400 caracteres. Aceita
 * quebra de linha, para separar parágrafos; recusa os outros caracteres de
 * controle (#1189).
 */
export const contributionTextSchema = z
  .string()
  .trim()
  .max(CONTRIBUTION_MAX_LENGTH, CONTRIBUTION_MESSAGES.MAX)
  .refine((value) => !/[^\P{Cc}\n]/u.test(value.replace(/\r\n?/g, '\n')), {
    message: CONTRIBUTION_MESSAGES.CONTROL,
  });

/**
 * Corpo de `PUT /api/portfolio/me/contributions/[projectId]`: substitui a
 * contribuição inteira. Texto vazio vira `null`; ids repetidos contam uma
 * vez. Sem texto e sem skills, a contribuição é apagada.
 */
export const contributionInputSchema = z.object({
  text: contributionTextSchema
    .transform((value) => value.replace(/\r\n?/g, '\n'))
    .transform((value) => value || null),
  skillIds: z
    .array(z.string().min(1))
    .max(50)
    .transform((ids) => Array.from(new Set(ids))),
});

export type ContributionInput = z.infer<typeof contributionInputSchema>;
