import { z } from 'zod';
import { SeekingLevel, WorkMode } from '@prisma/client';
import { LINE_BREAK_PATTERN } from '@/lib/validations/headline.schema';

/** Tamanho máximo da localização do portfólio (#1186). */
export const LOCATION_MAX_LENGTH = 60;

export const LOCATION_MESSAGES = {
  MAX: `Use no máximo ${LOCATION_MAX_LENGTH} caracteres.`,
  SINGLE_LINE: 'Escreva a localização em uma linha só.',
} as const;

/**
 * Localização do portfólio: cidade e estado, ou país ("Recife, PE",
 * "Brasil"). Nunca endereço. Texto simples numa linha só, sem espaços nas
 * pontas e com até 60 caracteres (#1186).
 */
export const locationTextSchema = z
  .string()
  .trim()
  .max(LOCATION_MAX_LENGTH, LOCATION_MESSAGES.MAX)
  .refine((value) => !LINE_BREAK_PATTERN.test(value), {
    message: LOCATION_MESSAGES.SINGLE_LINE,
  });

/** Regra da API: texto vazio vira `null`, que apaga a localização. */
export const locationSchema = locationTextSchema.transform(
  (value) => value || null
);

/** Lista sem repetição: a mesma opção enviada duas vezes conta uma vez. */
function uniqueList<T extends string>(values: readonly [T, ...T[]]) {
  return z.array(z.enum(values)).transform((list) => Array.from(new Set(list)));
}

/** Níveis de vaga procurados: estágio, trainee e júnior (#1186). */
export const seekingLevelsSchema = uniqueList(
  Object.values(SeekingLevel) as [SeekingLevel, ...SeekingLevel[]]
);

/** Formatos de trabalho aceitos: remoto, híbrido e presencial (#1186). */
export const workModesSchema = uniqueList(
  Object.values(WorkMode) as [WorkMode, ...WorkMode[]]
);
