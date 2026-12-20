import { z } from 'zod';

/** Tamanho máximo do título profissional do portfólio (#1185). */
export const HEADLINE_MAX_LENGTH = 80;

export const HEADLINE_MESSAGES = {
  MAX: `Use no máximo ${HEADLINE_MAX_LENGTH} caracteres.`,
  SINGLE_LINE: 'Escreva o título em uma linha só.',
} as const;

/**
 * Título profissional do portfólio ("Desenvolvedora Frontend · React"):
 * texto simples numa linha só, sem espaços nas pontas e com até 80
 * caracteres (#1185). O formulário de Meu portfólio usa esta regra como está
 * (#1190); a API usa `headlineSchema`, que ainda troca o texto vazio por
 * `null`.
 */
export const headlineTextSchema = z
  .string()
  .trim()
  .max(HEADLINE_MAX_LENGTH, HEADLINE_MESSAGES.MAX)
  // O título é uma linha: recusa caracteres de controle (\p{Cc}, inclusive
  // \n, \t e U+0085) e os separadores de linha e de parágrafo do Unicode
  // (U+2028, U+2029). Os de formatação (\p{Cf}) ficam, porque juntam emojis
  // compostos, como 👩‍💻.
  .refine((value) => !/[\p{Cc}\p{Zl}\p{Zp}]/u.test(value), {
    message: HEADLINE_MESSAGES.SINGLE_LINE,
  });

/** Regra da API: texto vazio vira `null`, que apaga o título (#1185). */
export const headlineSchema = headlineTextSchema.transform(
  (value) => value || null
);
