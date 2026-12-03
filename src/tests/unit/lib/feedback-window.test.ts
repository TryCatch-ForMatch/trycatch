import {
  FEEDBACK_WINDOW_DAYS,
  getFeedbackWindowEnd,
  isFeedbackWindowOpen,
} from '@/lib/feedback-window';

const COMPLETED_AT = new Date('2026-12-01T12:00:00.000Z');

describe('janela de avaliação do feedback', () => {
  it('dura 14 dias', () => {
    expect(FEEDBACK_WINDOW_DAYS).toBe(14);
  });

  it('fecha 14 dias depois da conclusão', () => {
    expect(getFeedbackWindowEnd(COMPLETED_AT)).toEqual(
      new Date('2026-12-15T12:00:00.000Z')
    );
  });

  it.each([
    ['no momento da conclusão', '2026-12-01T12:00:00.000Z', true],
    ['no meio da janela', '2026-12-08T00:00:00.000Z', true],
    ['no último instante', '2026-12-15T12:00:00.000Z', true],
    ['depois do prazo', '2026-12-15T12:00:00.001Z', false],
    ['antes da conclusão', '2026-12-01T11:59:59.999Z', false],
  ])('%s: aberta = %s', (_, now, expected) => {
    expect(isFeedbackWindowOpen(COMPLETED_AT, new Date(now))).toBe(expected);
  });

  it('fica fechada quando o projeto não tem data de conclusão', () => {
    expect(isFeedbackWindowOpen(null)).toBe(false);
  });
});
