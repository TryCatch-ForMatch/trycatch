import Link from 'next/link';
import { Children, isValidElement, type ReactNode } from 'react';
import type { Components } from 'react-markdown';
import { idDoTitulo, resolverLinkDoGuia } from '@/lib/guia';

/** Texto puro de um título, mesmo com negrito ou código dentro. */
function textoDe(children: ReactNode): string {
  // O toArray já descarta null, undefined e booleanos.
  return Children.toArray(children)
    .map((filho) =>
      isValidElement<{ children?: ReactNode }>(filho)
        ? textoDe(filho.props.children)
        : String(filho)
    )
    .join('');
}

/**
 * Como cada elemento do Markdown do guia aparece na tela.
 *
 * Fica separado do componente que usa o react-markdown para poder ser testado
 * sem ele (o pacote só existe como módulo ESM).
 */
export function criarComponentesDoGuia(arquivoAtual: string): Components {
  // Como no GitHub, títulos repetidos ganham sufixo: "exemplo", "exemplo-1".
  const usados = new Map<string, number>();
  const idUnico = (children: ReactNode) => {
    const base = idDoTitulo(textoDe(children));
    const vezes = usados.get(base) ?? 0;
    usados.set(base, vezes + 1);
    return vezes ? `${base}-${vezes}` : base;
  };

  return {
    h1: ({ children }) => (
      <h1
        id={idUnico(children)}
        className="mb-6 scroll-mt-24 text-3xl font-bold text-foreground"
      >
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2
        id={idUnico(children)}
        className="mt-10 mb-4 scroll-mt-24 border-b pb-2 text-2xl font-semibold text-foreground"
      >
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3
        id={idUnico(children)}
        className="mt-8 mb-3 scroll-mt-24 text-xl font-semibold text-foreground"
      >
        {children}
      </h3>
    ),
    p: ({ children }) => (
      <p className="my-4 leading-7 text-foreground/90">{children}</p>
    ),
    ul: ({ children, className }) => (
      <ul
        className={
          className?.includes('contains-task-list')
            ? 'my-4 space-y-2'
            : 'my-4 list-disc space-y-2 pl-6'
        }
      >
        {children}
      </ul>
    ),
    ol: ({ children, start }) => (
      <ol start={start} className="my-4 list-decimal space-y-2 pl-6">
        {children}
      </ol>
    ),
    li: ({ children }) => <li className="leading-7">{children}</li>,
    input: ({ type, checked }) =>
      type === 'checkbox' ? (
        <input
          type="checkbox"
          checked={checked}
          disabled
          readOnly
          className="mr-2 align-middle accent-primary"
        />
      ) : null,
    blockquote: ({ children }) => (
      <blockquote className="my-6 rounded-r-md border-l-4 border-primary bg-muted/50 px-4 py-1 text-muted-foreground">
        {children}
      </blockquote>
    ),
    table: ({ children }) => (
      <div className="my-6 overflow-x-auto rounded-md border">
        <table className="w-full border-collapse text-sm">{children}</table>
      </div>
    ),
    thead: ({ children }) => <thead className="bg-muted/60">{children}</thead>,
    th: ({ children }) => (
      <th className="border-b px-4 py-2 text-left font-semibold">{children}</th>
    ),
    td: ({ children }) => (
      <td className="border-b px-4 py-2 align-top">{children}</td>
    ),
    hr: () => <hr className="my-10 border-border" />,
    // Bloco de código (```): moldura própria, rolagem na horizontal, e o
    // <code> de dentro perde o fundo e o espaçamento do código curto.
    pre: ({ children }) => (
      <pre className="my-4 overflow-x-auto rounded-md border bg-muted/60 p-4 text-sm leading-6 [&>code]:bg-transparent [&>code]:p-0">
        {children}
      </pre>
    ),
    code: ({ children }) => (
      <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm">
        {children}
      </code>
    ),
    strong: ({ children }) => (
      <strong className="font-semibold text-foreground">{children}</strong>
    ),
    a: ({ href = '', children }) => {
      const link = resolverLinkDoGuia(href, arquivoAtual);
      const classe = 'font-medium text-primary underline underline-offset-4';

      return link.externo ? (
        <a
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className={classe}
        >
          {children}
        </a>
      ) : (
        <Link href={link.href} className={classe}>
          {children}
        </Link>
      );
    },
  };
}
