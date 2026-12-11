import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { criarComponentesDoGuia } from './componentesDoGuia';

type GuiaMarkdownProps = {
  conteudo: string;
  /** Arquivo de origem, relativo à pasta do guia; usado para resolver links. */
  arquivo: string;
};

/** Mostra uma página do Guia de Projetos. O HTML cru do Markdown é ignorado. */
export function GuiaMarkdown({
  conteudo,
  arquivo,
}: Readonly<GuiaMarkdownProps>) {
  return (
    <article className="text-base">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={criarComponentesDoGuia(arquivo)}
      >
        {conteudo}
      </ReactMarkdown>
    </article>
  );
}
