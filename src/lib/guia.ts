import fs from 'node:fs';
import path from 'node:path';

/**
 * Leitura do Guia de Projetos (conteudo/guia-de-projetos/).
 *
 * O texto do guia vive em arquivos Markdown no repositório. Estas funções
 * mapeiam endereços da área /dashboard/guide para esses arquivos e reescrevem
 * os links entre eles. Ver docs/02 - produto/conteudos/guia-de-projetos.md.
 */

export const GUIA_DIR = path.join(
  process.cwd(),
  'conteudo',
  'guia-de-projetos'
);
export const GUIA_ROTA = '/dashboard/guide';

/** Caminho da pasta do guia dentro do repositório, sempre com "/". */
const GUIA_NO_REPO = 'conteudo/guia-de-projetos';
const REPO_URL = 'https://github.com/TryCatch-ForMatch/trycatch';

/** Segmentos válidos: só letras minúsculas, números e hífen. */
const SEGMENTO_VALIDO = /^[a-z0-9-]+$/;

export type PaginaDoGuia = {
  slug: string[];
  /** Caminho do arquivo relativo à pasta do guia, com "/". */
  arquivo: string;
  titulo: string;
  conteudo: string;
};

export type LinkDoGuia = {
  href: string;
  externo: boolean;
};

/** Slug da página para um arquivo do guia ("modelos/README.md" → ["modelos"]). */
export function slugDoArquivo(arquivo: string): string[] {
  const semExtensao = arquivo.replace(/\.md$/, '');
  const partes = semExtensao.split('/').filter(Boolean);
  if (partes.at(-1) === 'README') partes.pop();
  return partes;
}

/** Endereço da página para um slug. */
export function rotaDoSlug(slug: string[]): string {
  return slug.length ? `${GUIA_ROTA}/${slug.join('/')}` : GUIA_ROTA;
}

/**
 * Arquivo do guia que corresponde a um slug, ou null.
 * Recusa qualquer segmento fora do padrão, o que impede sair da pasta do guia.
 */
export function arquivoDoSlug(
  slug: string[],
  dir: string = GUIA_DIR
): string | null {
  if (!slug.every((segmento) => SEGMENTO_VALIDO.test(segmento))) return null;

  const base = slug.join('/');
  const candidatos = base ? [`${base}.md`, `${base}/README.md`] : ['README.md'];

  return (
    candidatos.find((candidato) =>
      fs.existsSync(path.join(dir, ...candidato.split('/')))
    ) ?? null
  );
}

/** Título da página: o primeiro "# " do arquivo. */
export function tituloDoConteudo(conteudo: string, padrao: string): string {
  const linha = conteudo.split('\n').find((l) => l.startsWith('# '));
  return linha ? linha.slice(2).trim() : padrao;
}

export function lerPaginaDoGuia(
  slug: string[],
  dir: string = GUIA_DIR
): PaginaDoGuia | null {
  const arquivo = arquivoDoSlug(slug, dir);
  if (!arquivo) return null;

  const conteudo = fs.readFileSync(
    path.join(dir, ...arquivo.split('/')),
    'utf8'
  );
  return {
    slug,
    arquivo,
    titulo: tituloDoConteudo(conteudo, 'Guia de Projetos'),
    conteudo,
  };
}

/** Todos os arquivos .md do guia, relativos à pasta e com "/". */
export function listarArquivosDoGuia(dir: string = GUIA_DIR): string[] {
  if (!fs.existsSync(dir)) return [];

  return fs
    .readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .map((arquivo) => arquivo.split(path.sep).join('/'))
    .filter((arquivo) => arquivo.endsWith('.md'))
    .sort((a, b) => a.localeCompare(b));
}

/**
 * Reescreve um link escrito no Markdown para funcionar na plataforma.
 *
 * - Link externo (http, mailto) ou âncora: fica como está.
 * - Link para outro .md ou pasta do guia: vira a rota da página.
 * - Link para fora do guia (docs/, CONTRIBUTING.md): vira o arquivo no GitHub.
 */
export function resolverLinkDoGuia(
  href: string,
  arquivoAtual: string
): LinkDoGuia {
  if (/^[a-z][a-z0-9+.-]*:/i.test(href)) {
    return { href, externo: href.startsWith('http') };
  }
  if (href.startsWith('#')) return { href, externo: false };

  const [caminho, ancora] = href.split('#');
  const sufixo = ancora ? `#${ancora}` : '';
  const pastaAtual = path.posix.dirname(`${GUIA_NO_REPO}/${arquivoAtual}`);
  const destino = path.posix
    .normalize(path.posix.join(pastaAtual, caminho))
    .replace(/\/$/, '');
  const ehPasta = caminho.endsWith('/') || !path.posix.extname(destino);

  if (destino === GUIA_NO_REPO || destino.startsWith(`${GUIA_NO_REPO}/`)) {
    const relativo = destino.slice(GUIA_NO_REPO.length + 1);
    const arquivo = ehPasta
      ? `${relativo ? `${relativo}/` : ''}README.md`
      : relativo;
    if (arquivo.endsWith('.md')) {
      return {
        href: rotaDoSlug(slugDoArquivo(arquivo)) + sufixo,
        externo: false,
      };
    }
  }

  const tipo = ehPasta ? 'tree' : 'blob';
  return {
    href: `${REPO_URL}/${tipo}/develop/${encodeURI(destino)}${sufixo}`,
    externo: true,
  };
}

export type VizinhosDaEtapa = {
  anterior: { href: string; arquivo: string } | null;
  proxima: { href: string; arquivo: string } | null;
};

/** Arquivos de etapa ficam na raiz do guia e começam pelo número: "01-requisitos.md". */
const ARQUIVO_DE_ETAPA = /^\d{2}-[a-z0-9-]+\.md$/;

/**
 * Etapa anterior e próxima de uma página do guia.
 * Páginas que não são etapa (visão geral, exemplo, modelos) não têm vizinhos.
 */
export function vizinhosDaEtapa(
  arquivos: string[],
  arquivoAtual: string
): VizinhosDaEtapa {
  const etapas = arquivos.filter((a) => ARQUIVO_DE_ETAPA.test(a)).sort();
  const indice = etapas.indexOf(arquivoAtual);
  if (indice === -1) return { anterior: null, proxima: null };

  const montar = (arquivo: string | undefined) =>
    arquivo ? { href: rotaDoSlug(slugDoArquivo(arquivo)), arquivo } : null;

  return {
    anterior: montar(etapas[indice - 1]),
    proxima: montar(etapas[indice + 1]),
  };
}
