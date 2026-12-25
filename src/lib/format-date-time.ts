/** Data e hora no fuso de quem está vendo, no formato "21/12/2026, 15:00". */
export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
}
