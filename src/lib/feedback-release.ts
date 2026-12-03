// Mínimo de avaliações enviadas para liberar as recebidas num projeto (seção 8
// do documento de feedback): até 5 colegas, é preciso avaliar todos; com 6 ou
// mais, pelo menos 5. A mesma regra vale para as pendências e para a leitura
// das avaliações recebidas.

export const FEEDBACK_RELEASE_MINIMUM = 5;

/** Quantas avaliações a pessoa precisa enviar, dado o número de colegas. */
export function getRequiredToRelease(teammatesCount: number): number {
  return Math.min(Math.max(teammatesCount, 0), FEEDBACK_RELEASE_MINIMUM);
}

/** Quantas avaliações ainda faltam enviar para liberar as recebidas. */
export function getRemainingToRelease(
  teammatesCount: number,
  givenCount: number
): number {
  return Math.max(getRequiredToRelease(teammatesCount) - givenCount, 0);
}
