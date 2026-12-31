/** Meses abreviados do portfólio público: "Mar/2026". */
const MONTHS = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
];

/**
 * "Mar/2026", no fuso de Brasília, a partir de uma data ISO. O fuso fixo faz
 * o servidor e o navegador mostrarem o mesmo mês, sem diferença na
 * hidratação.
 */
export function formatMonthYear(iso: string): string {
  const parts = new Intl.DateTimeFormat('pt-BR', {
    month: 'numeric',
    year: 'numeric',
    timeZone: 'America/Sao_Paulo',
  }).formatToParts(new Date(iso));
  const month = Number(parts.find((part) => part.type === 'month')?.value);
  const year = parts.find((part) => part.type === 'year')?.value;
  return `${MONTHS[month - 1]}/${year}`;
}

/** Data de conclusão do certificado, como a API grava: `MM/AAAA`. */
const CERTIFICATE_DATE = /^(0[1-9]|1[0-2])\/(\d{4})$/;

/**
 * "Fev/2026" a partir do `MM/AAAA` do certificado (#1196). Um valor em outro
 * formato, de antes da validação, aparece como está.
 */
export function formatCertificateDate(date: string): string {
  const match = CERTIFICATE_DATE.exec(date.trim());
  if (!match) return date;
  return `${MONTHS[Number(match[1]) - 1]}/${match[2]}`;
}
