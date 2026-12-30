import { render, screen, within } from '@testing-library/react';
import Footer from '@/components/layout/Home/Footer';

const expectedColumns = [
  {
    title: 'Navegue',
    links: [
      ['Início', '/'],
      ['Sobre', '/about'],
      ['Portfólios', '/portfolios'],
      ['Dúvidas', '/#FAQ'],
    ],
  },
  {
    title: 'Contato',
    links: [
      ['LinkedIn', 'https://www.linkedin.com/company/trycatch-app'],
      ['Fale Conosco', '/contact'],
    ],
  },
  {
    title: 'Institucional',
    links: [
      ['Política de Privacidade', '/privacy'],
      ['Termos de Uso', '/terms'],
    ],
  },
];

describe('Footer', () => {
  it('mostra as três colunas com os mesmos links, na mesma ordem', () => {
    render(<Footer />);

    const titles = screen
      .getAllByRole('heading', { level: 4 })
      .map((heading) => heading.textContent);
    expect(titles).toEqual(expectedColumns.map(({ title }) => title));

    const lists = screen.getAllByRole('list');
    expect(lists).toHaveLength(expectedColumns.length);

    lists.forEach((list, index) => {
      const links = within(list)
        .getAllByRole('link')
        .map((link) => [link.textContent, link.getAttribute('href')]);
      expect(links).toEqual(expectedColumns[index].links);
    });
  });

  it('abre o LinkedIn em nova aba', () => {
    render(<Footer />);

    const linkedin = screen.getByRole('link', { name: 'LinkedIn' });
    expect(linkedin).toHaveAttribute('target', '_blank');
    expect(linkedin).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('abre os links internos na mesma aba', () => {
    render(<Footer />);

    const internalLinks = screen
      .getAllByRole('list')
      .flatMap((list) => within(list).getAllByRole('link'))
      .filter((link) => link.getAttribute('href')?.startsWith('/'));

    expect(internalLinks).toHaveLength(7);
    internalLinks.forEach((link) => {
      expect(link).not.toHaveAttribute('target');
      expect(link).not.toHaveAttribute('rel');
    });
  });

  it('mostra o ano atual no copyright', () => {
    render(<Footer />);

    const year = new Date().getFullYear();
    expect(
      screen.getByText(`© ${year} TryCatch®. Todos os direitos reservados.`)
    ).toBeInTheDocument();
  });

  it('mantém o mesmo estilo nos links das colunas', () => {
    render(<Footer />);

    screen
      .getAllByRole('list')
      .flatMap((list) => within(list).getAllByRole('link'))
      .forEach((link) => expect(link).toHaveClass('hover:text-gray-400'));
  });
});
