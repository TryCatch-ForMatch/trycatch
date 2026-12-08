import { FeedbackReportType } from '@prisma/client';
import { createFeedbackReportSchema } from '@/lib/validations/feedback.schema';

describe('createFeedbackReportSchema', () => {
  it('usa os mesmos tipos de denúncia do banco', () => {
    const types = createFeedbackReportSchema.options.map(
      (option) => option.shape.type.value
    );

    expect(types.sort()).toEqual(Object.values(FeedbackReportType).sort());
  });

  it('aceita o relato sobre alguém da equipe', () => {
    const result = createFeedbackReportSchema.parse({
      type: 'TEAM_MEMBER',
      projectId: 'project-1',
      reportedUserId: 'user-2',
      reason: '  Faltou com respeito nas reuniões.  ',
    });

    expect(result).toEqual({
      type: 'TEAM_MEMBER',
      projectId: 'project-1',
      reportedUserId: 'user-2',
      reason: 'Faltou com respeito nas reuniões.',
    });
  });

  it('aceita a denúncia de um texto recebido', () => {
    const result = createFeedbackReportSchema.parse({
      type: 'RECEIVED_TEXT',
      feedbackId: 'feedback-1',
      reason: 'Texto ofensivo.',
    });

    expect(result).toEqual({
      type: 'RECEIVED_TEXT',
      feedbackId: 'feedback-1',
      reason: 'Texto ofensivo.',
    });
  });

  it.each([
    ['motivo em branco', { reason: '   ' }],
    ['sem motivo', { reason: undefined }],
  ])('recusa %s', (_, override) => {
    const result = createFeedbackReportSchema.safeParse({
      type: 'RECEIVED_TEXT',
      feedbackId: 'feedback-1',
      ...override,
    });

    expect(result.success).toBe(false);
    expect(result.error?.flatten().fieldErrors.reason).toEqual([
      'Descreva o motivo.',
    ]);
  });

  it('recusa tipo desconhecido', () => {
    const result = createFeedbackReportSchema.safeParse({
      type: 'OUTRO',
      feedbackId: 'feedback-1',
      reason: 'Motivo.',
    });

    expect(result.success).toBe(false);
  });

  it('exige a pessoa relatada no relato sobre a equipe', () => {
    const result = createFeedbackReportSchema.safeParse({
      type: 'TEAM_MEMBER',
      projectId: 'project-1',
      reason: 'Motivo.',
    });

    expect(result.success).toBe(false);
  });
});
