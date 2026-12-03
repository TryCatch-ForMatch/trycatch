import { z } from 'zod';

// Lista fechada dos comportamentos (seção 5.1 do documento de feedback). Precisa
// bater com o enum `FeedbackAttrEnum` do Prisma; um teste confere isso.
export const FEEDBACK_ATTRIBUTES = [
  'COMUNICA_IMPEDIMENTOS',
  'ENTREGA_O_COMBINADO',
  'ENCARA_STACK_NOVA',
  'APOIA_A_EQUIPE',
  'PERGUNTA_ANTES_DE_DECIDIR',
  'RECEBE_REVISAO',
  'ADAPTA_A_MUDANCA',
] as const;

export const FEEDBACK_MAX_ATTRIBUTES = 3;

export const createFeedbackSchema = z
  .object({
    projectId: z.string().min(1, 'Projeto obrigatório.'),
    toUserId: z.string().min(1, 'Pessoa avaliada obrigatória.'),
    // Nenhum comportamento também vale (seção 5.6).
    attributes: z
      .array(z.enum(FEEDBACK_ATTRIBUTES, 'Comportamento inválido.'))
      .max(
        FEEDBACK_MAX_ATTRIBUTES,
        `Escolha no máximo ${FEEDBACK_MAX_ATTRIBUTES} comportamentos.`
      )
      .refine(
        (attributes) => new Set(attributes).size === attributes.length,
        'O mesmo comportamento foi escolhido mais de uma vez.'
      )
      .default([]),
    comment: z
      .string()
      .trim()
      .optional()
      .transform((comment) => comment || undefined),
    publicationAllowed: z.boolean().default(false),
  })
  .refine((data) => !data.publicationAllowed || data.comment !== undefined, {
    message: 'A autorização de publicação só vale quando há texto.',
    path: ['publicationAllowed'],
  });

export type CreateFeedbackInput = z.input<typeof createFeedbackSchema>;
export type CreateFeedbackData = z.output<typeof createFeedbackSchema>;
