/**
 * @jest-environment node
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  arquivoDoSlug,
  idDoTitulo,
  lerPaginaDoGuia,
  listarArquivosDoGuia,
  resolverLinkDoGuia,
  rotaDoSlug,
  slugDoArquivo,
  tituloDoConteudo,
  vizinhosDaEtapa,
} from '@/lib/guia';

const GITHUB = 'https://github.com/TryCatch-ForMatch/trycatch';

describe('slugDoArquivo e rotaDoSlug', () => {
  it.each([
    ['README.md', [], '/dashboard/guide'],
    ['exemplo.md', ['exemplo'], '/dashboard/guide/exemplo'],
    ['modelos/README.md', ['modelos'], '/dashboard/guide/modelos'],
    ['01-requisitos.md', ['01-requisitos'], '/dashboard/guide/01-requisitos'],
    [
      'modelos/visao.md',
      ['modelos', 'visao'],
      '/dashboard/guide/modelos/visao',
    ],
  ])('%s vira %j e %s', (arquivo, slug, rota) => {
    expect(slugDoArquivo(arquivo)).toEqual(slug);
    expect(rotaDoSlug(slug)).toBe(rota);
  });
});

describe('arquivoDoSlug', () => {
  let dir: string;

  beforeAll(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'guia-'));
    fs.writeFileSync(path.join(dir, 'README.md'), '# Guia');
    fs.writeFileSync(path.join(dir, 'exemplo.md'), '# Exemplo');
    fs.mkdirSync(path.join(dir, 'modelos'));
    fs.writeFileSync(path.join(dir, 'modelos', 'README.md'), '# Modelos');
  });

  afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

  it('acha a visão geral, uma página e uma pasta com README', () => {
    expect(arquivoDoSlug([], dir)).toBe('README.md');
    expect(arquivoDoSlug(['exemplo'], dir)).toBe('exemplo.md');
    expect(arquivoDoSlug(['modelos'], dir)).toBe('modelos/README.md');
  });

  it('devolve null para página que não existe', () => {
    expect(arquivoDoSlug(['nao-existe'], dir)).toBeNull();
  });

  it.each([[['..']], [['..', 'package']], [['Exemplo']], [['exemplo.md']]])(
    'recusa o segmento fora do padrão %j',
    (slug) => {
      expect(arquivoDoSlug(slug, dir)).toBeNull();
    }
  );

  it('lista os arquivos .md, inclusive em subpastas', () => {
    fs.writeFileSync(path.join(dir, 'anotacao.txt'), 'não é página');
    expect(listarArquivosDoGuia(dir)).toEqual([
      'exemplo.md',
      'modelos/README.md',
      'README.md',
    ]);
  });

  it('lista vazio quando a pasta não existe', () => {
    expect(listarArquivosDoGuia(path.join(dir, 'sumiu'))).toEqual([]);
  });
});

describe('lerPaginaDoGuia (conteúdo real do repositório)', () => {
  it('lê a visão geral', () => {
    const pagina = lerPaginaDoGuia([]);
    expect(pagina?.arquivo).toBe('README.md');
    expect(pagina?.titulo).toBe('Guia de Projetos');
  });

  it('lê os projetos de exemplo', () => {
    const pagina = lerPaginaDoGuia(['exemplo']);
    expect(pagina?.titulo).toBe('Projetos de exemplo');
    expect(pagina?.conteudo).toContain('Cardápio da Cantina');
  });

  it('devolve null para página que não existe', () => {
    expect(lerPaginaDoGuia(['nao-existe'])).toBeNull();
  });

  it('lista os arquivos do guia', () => {
    expect(listarArquivosDoGuia()).toEqual(
      expect.arrayContaining(['README.md', 'exemplo.md', 'modelos/README.md'])
    );
  });
});

describe('tituloDoConteudo', () => {
  it('usa o primeiro título de nível 1', () => {
    expect(tituloDoConteudo('texto\n# Requisitos\n## Outro', 'x')).toBe(
      'Requisitos'
    );
  });

  it('usa o padrão quando não há título', () => {
    expect(tituloDoConteudo('## Só subtítulo', 'Padrão')).toBe('Padrão');
  });
});

describe('idDoTitulo', () => {
  it.each([
    ['As etapas', 'as-etapas'],
    ['Essencial ou Completo?', 'essencial-ou-completo'],
    ['Formação da equipe', 'formação-da-equipe'],
    ['0 — Ideia e problema', '0--ideia-e-problema'],
    ['  Por onde começar  ', 'por-onde-começar'],
  ])('%s vira %s, como no GitHub', (titulo, id) => {
    expect(idDoTitulo(titulo)).toBe(id);
  });
});

describe('resolverLinkDoGuia', () => {
  it.each([
    ['exemplo.md', 'README.md', '/dashboard/guide/exemplo'],
    ['modelos/', 'README.md', '/dashboard/guide/modelos'],
    ['exemplo.md#tryCatch', 'README.md', '/dashboard/guide/exemplo#tryCatch'],
    ['../exemplo.md', 'modelos/README.md', '/dashboard/guide/exemplo'],
    ['../README.md', 'modelos/README.md', '/dashboard/guide'],
    ['./', 'README.md', '/dashboard/guide'],
  ])('%s (em %s) vira a rota %s', (href, atual, esperado) => {
    expect(resolverLinkDoGuia(href, atual)).toEqual({
      href: esperado,
      externo: false,
    });
  });

  it.each([
    [
      '../../CONTRIBUTING.md',
      'README.md',
      `${GITHUB}/blob/develop/CONTRIBUTING.md`,
    ],
    ['../../docs/', 'exemplo.md', `${GITHUB}/tree/develop/docs`],
    [
      'modelos/calculo.xlsx',
      'README.md',
      `${GITHUB}/blob/develop/conteudo/guia-de-projetos/modelos/calculo.xlsx`,
    ],
  ])('%s (em %s) vira o arquivo no GitHub', (href, atual, esperado) => {
    expect(resolverLinkDoGuia(href, atual)).toEqual({
      href: esperado,
      externo: true,
    });
  });

  it('não codifica duas vezes o caminho que já vem com %20', () => {
    expect(
      resolverLinkDoGuia(
        '../../docs/01%20-%20estrategia/visao/visao-produto.md',
        '00-ideia-e-problema.md'
      )
    ).toEqual({
      href: `${GITHUB}/blob/develop/docs/01%20-%20estrategia/visao/visao-produto.md`,
      externo: true,
    });
  });

  it('usa o caminho como está quando a codificação é inválida', () => {
    expect(resolverLinkDoGuia('../../docs/100%.md', 'README.md').href).toBe(
      `${GITHUB}/blob/develop/docs/100%25.md`
    );
  });

  it('mantém links externos e âncoras', () => {
    expect(resolverLinkDoGuia('https://figma.com', 'README.md')).toEqual({
      href: 'https://figma.com',
      externo: true,
    });
    expect(resolverLinkDoGuia('mailto:a@b.c', 'README.md')).toEqual({
      href: 'mailto:a@b.c',
      externo: false,
    });
    expect(resolverLinkDoGuia('#etapas', 'README.md')).toEqual({
      href: '#etapas',
      externo: false,
    });
  });
});

describe('vizinhosDaEtapa', () => {
  const arquivos = [
    'README.md',
    'exemplo.md',
    '01-requisitos.md',
    '00-ideia-e-problema.md',
    '02-desenho-da-solucao.md',
    'modelos/README.md',
  ];

  it('aponta a etapa anterior e a próxima, na ordem dos números', () => {
    expect(vizinhosDaEtapa(arquivos, '01-requisitos.md')).toEqual({
      anterior: {
        href: '/dashboard/guide/00-ideia-e-problema',
        arquivo: '00-ideia-e-problema.md',
      },
      proxima: {
        href: '/dashboard/guide/02-desenho-da-solucao',
        arquivo: '02-desenho-da-solucao.md',
      },
    });
  });

  it('não tem anterior na primeira etapa nem próxima na última', () => {
    expect(
      vizinhosDaEtapa(arquivos, '00-ideia-e-problema.md').anterior
    ).toBeNull();
    expect(
      vizinhosDaEtapa(arquivos, '02-desenho-da-solucao.md').proxima
    ).toBeNull();
  });

  it('pula etapas que ainda não foram escritas', () => {
    expect(
      vizinhosDaEtapa(
        ['00-ideia-e-problema.md', '03-planejamento.md'],
        '03-planejamento.md'
      ).anterior
    ).toEqual({
      href: '/dashboard/guide/00-ideia-e-problema',
      arquivo: '00-ideia-e-problema.md',
    });
  });

  it('ignora arquivo numerado que não está na lista de etapas', () => {
    expect(
      vizinhosDaEtapa(['01-requisitos.md', '10-extra.md'], '10-extra.md')
    ).toEqual({ anterior: null, proxima: null });
  });

  it('não tem vizinhos fora das etapas', () => {
    expect(vizinhosDaEtapa(arquivos, 'exemplo.md')).toEqual({
      anterior: null,
      proxima: null,
    });
  });
});
