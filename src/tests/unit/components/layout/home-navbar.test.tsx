import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useSession } from 'next-auth/react';
import { HomeNavBar } from '@/components/layout/Home/HomeNavBar';

jest.mock('next-auth/react', () => ({
  useSession: jest.fn(),
}));

const mockedUseSession = useSession as jest.Mock;

function renderWithStatus(
  status: 'loading' | 'authenticated' | 'unauthenticated'
) {
  mockedUseSession.mockReturnValue({ status, data: null });
  render(<HomeNavBar />);
}

describe('HomeNavBar', () => {
  it('mostra o botão Login para quem não está logado', () => {
    renderWithStatus('unauthenticated');

    expect(screen.getByRole('link', { name: 'Login' })).toHaveAttribute(
      'href',
      '/login'
    );
    expect(
      screen.queryByRole('link', { name: 'Dashboard' })
    ).not.toBeInTheDocument();
  });

  it('mostra o botão Dashboard para quem está logado', () => {
    renderWithStatus('authenticated');

    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
      'href',
      '/dashboard'
    );
    expect(
      screen.queryByRole('link', { name: 'Login' })
    ).not.toBeInTheDocument();
  });

  describe('links do menu', () => {
    const expectedLinks = [
      ['Início', '/'],
      ['Sobre', '/#aboutUs'],
      ['Portfolios', '/portfolios'],
      ['Dúvidas', '/#FAQ'],
      ['Contato', '/contact'],
      ['Login', '/login'],
    ];

    const linksOf = (list: HTMLElement) =>
      within(list)
        .getAllByRole('link')
        .map((link) => [link.textContent, link.getAttribute('href')]);

    const openMobileMenu = () =>
      userEvent.click(screen.getByRole('button', { name: 'Abrir menu' }));

    const mobileList = () => screen.getAllByRole('list')[1];

    it('mostra os mesmos links, na mesma ordem, nos dois menus', async () => {
      renderWithStatus('unauthenticated');
      await openMobileMenu();

      const [desktopList] = screen.getAllByRole('list');
      expect(linksOf(desktopList)).toEqual(expectedLinks);
      expect(linksOf(mobileList())).toEqual(expectedLinks);
    });

    it('fecha o menu do celular ao clicar num link', async () => {
      renderWithStatus('unauthenticated');
      await openMobileMenu();

      await userEvent.click(
        within(mobileList()).getByRole('link', { name: 'Sobre' })
      );

      expect(screen.getAllByRole('list')).toHaveLength(1);
    });

    it('fecha o menu do celular ao clicar no botão Login', async () => {
      renderWithStatus('unauthenticated');
      await openMobileMenu();

      await userEvent.click(
        within(mobileList()).getByRole('link', { name: 'Login' })
      );

      expect(screen.getAllByRole('list')).toHaveLength(1);
    });

    it('foca o primeiro link ao abrir e devolve o foco ao botão com Esc', async () => {
      renderWithStatus('unauthenticated');
      await openMobileMenu();

      expect(
        within(mobileList()).getByRole('link', { name: 'Início' })
      ).toHaveFocus();

      await userEvent.keyboard('{Escape}');

      expect(screen.getAllByRole('list')).toHaveLength(1);
      expect(screen.getByRole('button', { name: 'Abrir menu' })).toHaveFocus();
    });
  });

  it('não mostra Login nem Dashboard enquanto a sessão carrega', () => {
    renderWithStatus('loading');

    expect(
      screen.queryByRole('link', { name: 'Login' })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: 'Dashboard' })
    ).not.toBeInTheDocument();
  });
});
