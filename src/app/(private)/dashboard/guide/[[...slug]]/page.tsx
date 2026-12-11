import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { GuiaMarkdown } from '@/components/Dashboard/Guia/GuiaMarkdown';
import {
  GUIA_ROTA,
  lerPaginaDoGuia,
  listarArquivosDoGuia,
  slugDoArquivo,
  vizinhosDaEtapa,
} from '@/lib/guia';

type GuiaPageProps = {
  params: Promise<{ slug?: string[] }>;
};

export function generateStaticParams() {
  return listarArquivosDoGuia().map((arquivo) => ({
    slug: slugDoArquivo(arquivo),
  }));
}

export async function generateMetadata({
  params,
}: Readonly<GuiaPageProps>): Promise<Metadata> {
  const { slug = [] } = await params;
  const pagina = lerPaginaDoGuia(slug);

  return {
    title: pagina?.titulo ?? 'Guia de Projetos',
    description:
      'Guia de Projetos do TryCatch: como levar um projeto de software do problema à entrega.',
  };
}

export default async function GuiaPage({ params }: Readonly<GuiaPageProps>) {
  const { slug = [] } = await params;
  const pagina = lerPaginaDoGuia(slug);
  if (!pagina) notFound();

  const { anterior, proxima } = vizinhosDaEtapa(
    listarArquivosDoGuia(),
    pagina.arquivo
  );
  const tituloDe = (arquivo: string) =>
    lerPaginaDoGuia(slugDoArquivo(arquivo))?.titulo ?? arquivo;

  return (
    <div className="mx-auto max-w-5xl px-2 py-6 md:px-4">
      {slug.length > 0 && (
        <Link
          href={GUIA_ROTA}
          className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Guia de Projetos
        </Link>
      )}

      <GuiaMarkdown conteudo={pagina.conteudo} arquivo={pagina.arquivo} />

      {(anterior || proxima) && (
        <nav
          aria-label="Navegação entre etapas"
          className="mt-12 flex flex-col gap-3 border-t pt-6 sm:flex-row sm:justify-between"
        >
          {anterior ? (
            <Link
              href={anterior.href}
              className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {tituloDe(anterior.arquivo)}
            </Link>
          ) : (
            <span />
          )}
          {proxima && (
            <Link
              href={proxima.href}
              className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline sm:ml-auto"
            >
              {tituloDe(proxima.arquivo)}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
