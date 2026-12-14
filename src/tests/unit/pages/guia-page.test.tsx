import { render, screen } from '@testing-library/react';
import GuiaPage, {
  generateMetadata,
  generateStaticParams,
} from '@/app/(private)/dashboard/guide/[[...slug]]/page';
import { vizinhosDaEtapa } from '@/lib/guia';

jest.mock('@/components/Dashboard/Guia/GuiaMarkdown', () => ({
  GuiaMarkdown: ({ arquivo }: { arquivo: string }) => (
    <div data-testid="markdown">{arquivo}</div>
  ),
}));

jest.mock('next/navigation', () => ({
  notFound: jest.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
}));

jest.mock('@/lib/guia', () => {
  const real = jest.requireActual('@/lib/guia');
  return { ...real, vizinhosDaEtapa: jest.fn(real.vizinhosDaEtapa) };
});

const comSlug = (slug?: string[]) => ({ params: Promise.resolve({ slug }) });

describe('GuiaPage', () => {
  it('mostra a visão geral sem o link de voltar', async () => {
    render(await GuiaPage(comSlug()));

    expect(screen.getByTestId('markdown')).toHaveTextContent('README.md');
    expect(
      screen.queryByRole('link', { name: 'Guia de Projetos' })
    ).not.toBeInTheDocument();
  });

  it('mostra uma página interna com o link de voltar para a visão geral', async () => {
    render(await GuiaPage(comSlug(['exemplo'])));

    expect(screen.getByTestId('markdown')).toHaveTextContent('exemplo.md');
    expect(
      screen.getByRole('link', { name: 'Guia de Projetos' })
    ).toHaveAttribute('href', '/dashboard/guide');
    expect(
      screen.queryByRole('navigation', { name: 'Navegação entre etapas' })
    ).not.toBeInTheDocument();
  });

  it('responde "não encontrado" para página que não existe', async () => {
    await expect(GuiaPage(comSlug(['nao-existe']))).rejects.toThrow(
      'NEXT_NOT_FOUND'
    );
  });

  it('mostra a etapa anterior e a próxima pelo título', async () => {
    jest.mocked(vizinhosDaEtapa).mockReturnValueOnce({
      anterior: { href: '/dashboard/guide', arquivo: 'README.md' },
      proxima: { href: '/dashboard/guide/exemplo', arquivo: 'exemplo.md' },
    });
    render(await GuiaPage(comSlug(['exemplo'])));

    const nav = screen.getByRole('navigation', {
      name: 'Navegação entre etapas',
    });
    expect(nav).toHaveTextContent('Guia de Projetos');
    expect(
      screen.getByRole('link', { name: 'Projetos de exemplo' })
    ).toHaveAttribute('href', '/dashboard/guide/exemplo');
  });

  it('mostra só a próxima etapa na primeira, e usa o nome do arquivo sem título', async () => {
    jest.mocked(vizinhosDaEtapa).mockReturnValueOnce({
      anterior: null,
      proxima: { href: '/dashboard/guide/09-fim', arquivo: '09-fim.md' },
    });
    render(await GuiaPage(comSlug(['exemplo'])));

    expect(screen.getByRole('link', { name: '09-fim.md' })).toHaveAttribute(
      'href',
      '/dashboard/guide/09-fim'
    );
  });
});

describe('metadados e páginas geradas', () => {
  it('gera uma página para cada arquivo do guia', () => {
    expect(generateStaticParams()).toEqual(
      expect.arrayContaining([
        { slug: [] },
        { slug: ['exemplo'] },
        { slug: ['modelos'] },
      ])
    );
  });

  it('usa o título do arquivo, ou o do guia quando a página não existe', async () => {
    expect((await generateMetadata(comSlug(['exemplo']))).title).toBe(
      'Projetos de exemplo'
    );
    expect((await generateMetadata(comSlug(['nao-existe']))).title).toBe(
      'Guia de Projetos'
    );
  });
});
