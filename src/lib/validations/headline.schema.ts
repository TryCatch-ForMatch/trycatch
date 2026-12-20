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
 * caracteres. Texto vazio vira `null`, que apaga o título (#1185).
 */
export const headlineSchema = z
  .string()
  .trim()
  .max(HEADLINE_MAX_LENGTH, HEADLINE_MESSAGES.MAX)
  // Sem quebra de linha nem caractere de controle: o título é uma linha.
  .refine((value) => !/[\u0000-\u001F\u007F]/.test(value), {
    message: HEADLINE_MESSAGES.SINGLE_LINE,
  })
  .transform((value) => value || null);
