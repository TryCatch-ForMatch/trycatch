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

export type FeedbackAttribute = (typeof FEEDBACK_ATTRIBUTES)[number];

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

// Denúncia de feedback (seção 7.1 do documento de feedback). Os tipos precisam
// bater com o enum `FeedbackReportType` do Prisma; um teste confere isso.

const reportReasonSchema = z
  .string('Descreva o motivo.')
  .trim()
  .min(1, 'Descreva o motivo.');

export const createFeedbackReportSchema = z.discriminatedUnion(
  'type',
  [
    // "Relatar um problema com esta pessoa": quem avalia, sobre alguém da equipe.
    z.object({
      type: z.literal('TEAM_MEMBER'),
      projectId: z.string().min(1, 'Projeto obrigatório.'),
      reportedUserId: z.string().min(1, 'Pessoa relatada obrigatória.'),
      reason: reportReasonSchema,
    }),
    // "Denunciar abuso ou desrespeito": quem recebeu, sobre um texto recebido.
    z.object({
      type: z.literal('RECEIVED_TEXT'),
      feedbackId: z.string().min(1, 'Feedback obrigatório.'),
      reason: reportReasonSchema,
    }),
  ],
  'Tipo de denúncia inválido.'
);

export type CreateFeedbackReportInput = z.input<
  typeof createFeedbackReportSchema
>;
export type CreateFeedbackReportData = z.output<
  typeof createFeedbackReportSchema
>;

/** Publicar ou tirar do portfólio um texto recebido (seção 6.3). */
export const updateFeedbackPublicationSchema = z.object({
  published: z.boolean({ error: 'Informe se o texto deve ser publicado.' }),
});

export type UpdateFeedbackPublicationData = z.output<
  typeof updateFeedbackPublicationSchema
>;
