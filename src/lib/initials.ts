// Divide o texto em letras como a pessoa as vê (grafemas): letra com acento
// e emoji composto contam como uma letra só.
const segmenter =
  typeof Intl !== 'undefined' && 'Segmenter' in Intl
    ? new Intl.Segmenter('pt-BR', { granularity: 'grapheme' })
    : null;

function firstLetter(word: string): string {
  if (segmenter) {
    const [first] = segmenter.segment(word);
    return first?.segment ?? '';
  }
  // Navegador sem `Intl.Segmenter`: o NFC já junta o acento solto à letra.
  return Array.from(word)[0] ?? '';
}

/**
 * Iniciais do nome para o avatar sem foto (#1211): a primeira letra do
 * primeiro e do segundo nome ("Luna Oliveira" → "LO"); com um nome só, uma
 * letra ("Luna" → "L"). Ignora espaços extras, mantém acentos ("Ágata" → "Á",
 * mesmo com o acento digitado separado) e não corta emoji composto ao meio
 * ("👩‍💻"). Sem nome, devolve "".
 */
export function getInitials(name: string | null | undefined): string {
  return (name ?? '')
    .normalize('NFC')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(firstLetter)
    .join('')
    .toLocaleUpperCase('pt-BR');
}
