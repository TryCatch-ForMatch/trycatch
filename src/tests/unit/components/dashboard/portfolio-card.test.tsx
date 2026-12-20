import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';
import { PortfolioCard } from '@/components/Dashboard/MemberDashboard';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import type { PortfolioOverview } from '@/lib/portfolio-checklist.service';

const refresh = jest.fn();
const invalidateQueries = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ refresh }),
}));
jest.mock('@tanstack/react-query', () => ({
  useQueryClient: () => ({ invalidateQueries }),
}));
jest.mock('@/lib/axios/axiosTryCatch', () => ({
  apiTryCatch: { patch: jest.fn() },
}));
jest.mock('sonner', () => ({
  toast: { error: jest.fn(), success: jest.fn() },
}));

const overview = (
  overrides: Partial<PortfolioOverview> = {}
): PortfolioOverview => ({
  username: 'ada',
  portfolioPublic: true,
  checklist: [
    { key: 'BIO_AND_AVATAR', done: true, href: '/dashboard/portfolio' },
    { key: 'GITHUB_AND_LINKEDIN', done: true, href: '/dashboard/portfolio' },
    { key: 'SKILLS', done: false, href: '/dashboard/portfolio' },
    { key: 'CERTIFICATE', done: false, href: '/dashboard/portfolio' },
  ],
  ...overrides,
});

describe('PortfolioCard (#1162)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('mostra o título e a lista, sem percentual nem barra', () => {
    render(<PortfolioCard overview={overview()} />);

    expect(
      screen.getByRole('heading', { level: 2, name: 'Meu portfólio' })
    ).toBeInTheDocument();
    expect(screen.queryByText(/%/)).not.toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it('item feito tem ícone e texto; o que falta leva à tela onde se completa', () => {
    render(
      <PortfolioCard
        overview={overview({
          checklist: [
            { key: 'BIO_AND_AVATAR', done: true, href: '/dashboard/profile' },
            { key: 'CERTIFICATE', done: false, href: '/dashboard/portfolio' },
          ],
        })}
      />
    );

    const [done, todo] = screen.getAllByRole('listitem');
    expect(done).toHaveTextContent('Feito: Bio e foto de perfil');
    expect(within(done).queryByRole('link')).not.toBeInTheDocument();
    expect(
      within(todo).getByRole('link', {
        name: 'Falta: Adicionar 1º certificado',
      })
    ).toHaveAttribute('href', '/dashboard/portfolio');
  });

  it('avisa quando não falta nada', () => {
    render(
      <PortfolioCard
        overview={overview({
          checklist: [
            { key: 'SKILLS', done: true, href: '/dashboard/portfolio' },
          ],
        })}
      />
    );

    expect(
      screen.getByText('Tudo pronto no seu portfólio.')
    ).toBeInTheDocument();
  });

  it('público: "Ver público" em nova aba e "Editar"', () => {
    render(<PortfolioCard overview={overview()} />);

    const publicLink = screen.getByRole('link', {
      name: 'Ver público (abre em nova aba)',
    });
    expect(publicLink).toHaveAttribute('href', '/portfolio/ada');
    expect(publicLink).toHaveAttribute('target', '_blank');
    expect(publicLink).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.getByRole('link', { name: 'Editar' })).toHaveAttribute(
      'href',
      '/dashboard/portfolio'
    );
  });

  it('privado ou sem username, não oferece "Ver público"', () => {
    const { unmount } = render(
      <PortfolioCard overview={overview({ portfolioPublic: false })} />
    );
    expect(
      screen.queryByRole('link', { name: /Ver público/ })
    ).not.toBeInTheDocument();
    unmount();

    render(<PortfolioCard overview={overview({ username: null })} />);
    expect(
      screen.queryByRole('link', { name: /Ver público/ })
    ).not.toBeInTheDocument();
  });

  it('o botão anuncia o estado e a ação', () => {
    render(<PortfolioCard overview={overview()} />);

    expect(
      screen.getByRole('button', {
        name: 'Portfólio Público. Tornar privado',
      })
    ).toBeInTheDocument();
  });

  it('pede confirmação antes de tornar privado e envia só a visibilidade', async () => {
    (apiTryCatch.patch as jest.Mock).mockResolvedValue({ data: {} });
    render(<PortfolioCard overview={overview()} />);

    await userEvent.click(
      screen.getByRole('button', { name: /Portfólio Público/ })
    );
    const dialog = await screen.findByRole('alertdialog');
    expect(apiTryCatch.patch).not.toHaveBeenCalled();

    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Tornar privado' })
    );

    await waitFor(() =>
      expect(apiTryCatch.patch).toHaveBeenCalledWith('/portfolio/me', {
        portfolioPublic: false,
      })
    );
    expect(
      await screen.findByRole('button', {
        name: 'Portfólio Privado. Tornar público',
      })
    ).toBeInTheDocument();
    expect(invalidateQueries).toHaveBeenCalled();
    expect(refresh).toHaveBeenCalled();
  });

  it('cancelar a confirmação não muda nada', async () => {
    render(<PortfolioCard overview={overview()} />);

    await userEvent.click(
      screen.getByRole('button', { name: /Portfólio Público/ })
    );
    await userEvent.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: 'Cancelar',
      })
    );

    expect(apiTryCatch.patch).not.toHaveBeenCalled();
  });

  it('torna público direto, sem confirmação', async () => {
    (apiTryCatch.patch as jest.Mock).mockResolvedValue({ data: {} });
    render(<PortfolioCard overview={overview({ portfolioPublic: false })} />);

    await userEvent.click(
      screen.getByRole('button', { name: /Portfólio Privado/ })
    );

    await waitFor(() =>
      expect(apiTryCatch.patch).toHaveBeenCalledWith('/portfolio/me', {
        portfolioPublic: true,
      })
    );
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('mostra a mensagem da API e mantém o estado se falhar', async () => {
    (apiTryCatch.patch as jest.Mock).mockRejectedValue({
      isAxiosError: true,
      response: { data: { message: 'Erro interno no servidor.' } },
    });
    render(<PortfolioCard overview={overview({ portfolioPublic: false })} />);

    await userEvent.click(
      screen.getByRole('button', { name: /Portfólio Privado/ })
    );

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('Erro interno no servidor.')
    );
    expect(
      screen.getByRole('button', { name: /Portfólio Privado/ })
    ).toBeInTheDocument();
    expect(refresh).not.toHaveBeenCalled();
  });

  it('acompanha a visibilidade quando a página é atualizada com outro valor', () => {
    const { rerender } = render(
      <PortfolioCard overview={overview({ portfolioPublic: false })} />
    );
    expect(
      screen.getByRole('button', { name: /Portfólio Privado/ })
    ).toBeInTheDocument();

    rerender(<PortfolioCard overview={overview({ portfolioPublic: true })} />);

    expect(
      screen.getByRole('button', { name: 'Portfólio Público. Tornar privado' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Ver público/ })
    ).toBeInTheDocument();
  });
});
