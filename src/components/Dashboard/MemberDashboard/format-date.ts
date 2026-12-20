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

function monthYear(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    month: 'numeric',
    year: 'numeric',
    timeZone,
  }).formatToParts(date);
  const month = Number(parts.find(({ type }) => type === 'month')?.value);
  const year = parts.find(({ type }) => type === 'year')?.value;
  return `${MONTHS[month - 1]}/${year}`;
}

// O prazo é só data (o formulário envia `AAAA-MM-DD`, gravado à meia-noite
// UTC): formatar em UTC evita cair no mês anterior no Brasil.
export function formatDeadline(deadline: string) {
  return monthYear(new Date(deadline), 'UTC');
}

// A conclusão é um instante: mês e ano no horário de Brasília.
export function formatCompletedAt(completedAt: string) {
  return monthYear(new Date(completedAt), 'America/Sao_Paulo');
}
