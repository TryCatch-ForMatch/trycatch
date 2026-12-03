// Janela de avaliação do feedback (seção 8 do documento de feedback): a equipe
// tem 14 dias, contados da conclusão do projeto, para se avaliar. Depois disso
// a janela fecha e ninguém avalia mais aquele projeto.

export const FEEDBACK_WINDOW_DAYS = 14;

const DAY_IN_MS = 24 * 60 * 60 * 1000;

export function getFeedbackWindowEnd(completedAt: Date): Date {
  return new Date(completedAt.getTime() + FEEDBACK_WINDOW_DAYS * DAY_IN_MS);
}

// Sem `completedAt` não há como saber quando a janela abriu, então ela é tratada
// como fechada. Isso só acontece com projetos concluídos antes da #911.
export function isFeedbackWindowOpen(
  completedAt: Date | null,
  now: Date = new Date()
): boolean {
  if (!completedAt) return false;
  return now >= completedAt && now <= getFeedbackWindowEnd(completedAt);
}
