import { z } from 'zod';

/** Tamanho máximo do texto da contribuição no projeto (#1189). */
export const CONTRIBUTION_MAX_LENGTH = 400;

export const CONTRIBUTION_MESSAGES = {
  MAX: `Use no máximo ${CONTRIBUTION_MAX_LENGTH} caracteres.`,
  CONTROL: 'O texto tem caracteres que não são aceitos.',
} as const;

/**
 * O texto como ele é medido e salvo: a quebra de linha do Windows (`\r\n`)
 * vira `\n` e os espaços das pontas saem. O contador do formulário usa a
 * mesma conta, para não mostrar um tamanho diferente do que a API mede.
 */
export function normalizeContributionText(value: string): string {
  return value.replace(/\r\n?/g, '\n').trim();
}

/**
 * Texto da contribuição: escrito pela própria pessoa, sobre o que ela fez no
 * projeto. Texto simples, sem espaços nas pontas, até 400 caracteres. Aceita
 * quebra de linha, para separar parágrafos; recusa os outros caracteres de
 * controle (#1189).
 */
export const contributionTextSchema = z
  .string()
  // A quebra de linha vira `\n` antes de medir: `\r\n` (Windows) conta como
  // um caractere, igual ao `\n`.
  .transform(normalizeContributionText)
  .pipe(
    z
      .string()
      .max(CONTRIBUTION_MAX_LENGTH, CONTRIBUTION_MESSAGES.MAX)
      .refine((value) => !/[^\P{Cc}\n]/u.test(value), {
        message: CONTRIBUTION_MESSAGES.CONTROL,
      })
  );

/**
 * Corpo de `PUT /api/portfolio/me/contributions/[projectId]`: substitui a
 * contribuição inteira. Texto vazio vira `null`; ids repetidos contam uma
 * vez. Sem texto e sem skills, a contribuição é apagada.
 */
export const contributionInputSchema = z.object({
  text: contributionTextSchema.transform((value) => value || null),
  // O limite de 50 vale depois de tirar as repetidas; o de 200 só protege
  // contra um corpo enorme.
  skillIds: z
    .array(z.string().min(1))
    .max(200)
    .transform((ids) => Array.from(new Set(ids)))
    .pipe(z.array(z.string()).max(50)),
});

export type ContributionInput = z.infer<typeof contributionInputSchema>;

/**
 * O corpo como ele é enviado à API, antes da validação: `text` é sempre
 * texto (vazio apaga). Não mande a saída de `contributionInputSchema`, em que
 * o texto vazio já virou `null`: a API valida de novo e recusaria.
 */
export type ContributionRequest = z.input<typeof contributionInputSchema>;
