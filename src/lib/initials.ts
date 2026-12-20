/**
 * Iniciais do nome para o avatar sem foto (#1211): a primeira letra do
 * primeiro e do segundo nome ("Luna Oliveira" → "LO"); com um nome só, uma
 * letra ("Luna" → "L"). Ignora espaços extras, mantém acentos ("Ágata" → "Á")
 * e não corta emoji nem letra composta ao meio. Sem nome, devolve "".
 */
export function getInitials(name: string | null | undefined): string {
  return (name ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join('')
    .toLocaleUpperCase('pt-BR');
}
