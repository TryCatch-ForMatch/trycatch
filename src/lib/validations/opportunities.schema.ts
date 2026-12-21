import { z } from 'zod';
import type { WorkMode } from '@prisma/client';
import { LINE_BREAK_PATTERN } from '@/lib/validations/headline.schema';

/** Tamanho máximo da localização do portfólio (#1186). */
export const LOCATION_MAX_LENGTH = 60;

export const LOCATION_MESSAGES = {
  MAX: `Use no máximo ${LOCATION_MAX_LENGTH} caracteres.`,
  SINGLE_LINE: 'Escreva a localização em uma linha só.',
  NO_ADDRESS: 'Informe só cidade e estado, ou país, sem endereço.',
} as const;

/**
 * Localização do portfólio: cidade e estado, ou país ("Recife, PE",
 * "Brasil"). Nunca endereço. Texto simples numa linha só, sem espaços nas
 * pontas, com até 60 caracteres e sem números (#1186). Números são o sinal
 * mais claro de endereço (número da casa, CEP, apartamento) e não aparecem
 * em nome de cidade, estado ou país. A regra não pega endereço escrito só
 * com letras; a orientação do formulário cobre o resto.
 */
export const locationTextSchema = z
  .string()
  .trim()
  .max(LOCATION_MAX_LENGTH, LOCATION_MESSAGES.MAX)
  .refine((value) => !LINE_BREAK_PATTERN.test(value), {
    message: LOCATION_MESSAGES.SINGLE_LINE,
  })
  .refine((value) => !/\p{N}/u.test(value), {
    message: LOCATION_MESSAGES.NO_ADDRESS,
  });

/** Regra da API: texto vazio vira `null`, que apaga a localização. */
export const locationSchema = locationTextSchema.transform(
  (value) => value || null
);

/**
 * Formatos de trabalho aceitos (#1186). A lista fica aqui, e não vem do
 * enum do Prisma em tempo de execução, para a validação funcionar mesmo sem
 * o Prisma Client gerado (build com cache antigo) e no navegador. O
 * `satisfies` e o tipo abaixo fazem o `tsc` acusar se a lista e o enum
 * `WorkMode` do schema deixarem de ter os mesmos valores.
 */
export const WORK_MODES = [
  'REMOTO',
  'HIBRIDO',
  'PRESENCIAL',
] as const satisfies readonly WorkMode[];

type MissingWorkMode = Exclude<WorkMode, (typeof WORK_MODES)[number]>;
const workModesCoverEnum: [MissingWorkMode] extends [never] ? true : never =
  true;
void workModesCoverEnum;

/** Lista sem repetição: a mesma opção enviada duas vezes conta uma vez. */
export const workModesSchema = z
  .array(z.enum(WORK_MODES))
  .transform((list) => Array.from(new Set(list)));
