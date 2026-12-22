import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';
import { PortfolioHeaderSection } from '@/components/Portfolio/sections/PortfolioHeaderSection';
import type { PortfolioPublicResponse } from '@/types/portfolio.types';

jest.mock('sonner', () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));

const portfolio = (
  overrides: Partial<PortfolioPublicResponse> = {}
): PortfolioPublicResponse => ({
  username: 'luna-dev',
  name: 'Luna Oliveira',
  bio: 'Gosto de interfaces acessíveis.',
  avatar: null,
  skills: [],
  headline: 'Desenvolvedora Frontend · React',
  github: 'https://github.com/luna',
  linkedin: 'https://linkedin.com/in/luna',
  email: 'luna@exemplo.com',
  ...overrides,
});

const writeText = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText },
    configurable: true,
  });
});

async function openContact() {
  await userEvent.click(
    screen.getByRole('button', { name: 'Entre em contato' })
  );
  return screen.findByRole('dialog', { name: 'Falar com Luna Oliveira' });
}

describe('PortfolioHeaderSection (#1190)', () => {
  it('tem o nome como único h1, com @username, título e bio', () => {
    render(<PortfolioHeaderSection data={portfolio()} />);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(
      screen.getByRole('region', { name: 'Luna Oliveira' })
    ).toBeInTheDocument();
    expect(screen.getByText('@luna-dev')).toBeInTheDocument();
    expect(
      screen.getByText('Desenvolvedora Frontend · React')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Gosto de interfaces acessíveis.')
    ).toBeInTheDocument();
  });

  it('sem foto, mostra as iniciais', () => {
    render(<PortfolioHeaderSection data={portfolio()} />);

    expect(screen.getByText('LO')).toBeInTheDocument();
  });

  it('com foto, a imagem tem texto alternativo', () => {
    render(
      <PortfolioHeaderSection
        data={portfolio({ avatar: 'https://exemplo.com/luna.png' })}
      />
    );

    expect(
      screen.getByRole('img', { name: 'Luna Oliveira' })
    ).toBeInTheDocument();
  });

  it('sem título nem bio, não deixa espaço vazio nem separador', () => {
    render(
      <PortfolioHeaderSection
        data={portfolio({ headline: undefined, bio: null })}
      />
    );

    expect(screen.queryByText('·')).not.toBeInTheDocument();
    expect(
      screen.queryByText('Gosto de interfaces acessíveis.')
    ).not.toBeInTheDocument();
  });

  it('GitHub e LinkedIn abrem em nova aba e anunciam isso', () => {
    render(<PortfolioHeaderSection data={portfolio()} />);

    const github = screen.getByRole('link', {
      name: 'GitHub (abre em nova aba)',
    });
    expect(github).toHaveAttribute('href', 'https://github.com/luna');
    expect(github).toHaveAttribute('target', '_blank');
    expect(github).toHaveAttribute('rel', 'noopener noreferrer');
    expect(
      screen.getByRole('link', { name: 'LinkedIn (abre em nova aba)' })
    ).toHaveAttribute('href', 'https://linkedin.com/in/luna');
  });

  it('com os toggles desligados, não mostra GitHub, LinkedIn nem o contato', () => {
    render(
      <PortfolioHeaderSection
        data={portfolio({
          github: undefined,
          linkedin: undefined,
          email: undefined,
        })}
      />
    );

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Entre em contato' })
    ).not.toBeInTheDocument();
  });

  describe('Entre em contato', () => {
    it('abre o diálogo com os canais escolhidos e o link do portfólio', async () => {
      render(<PortfolioHeaderSection data={portfolio()} />);

      const dialog = await openContact();

      expect(
        within(dialog).getByRole('link', {
          name: /LinkedIn.*\(abre em nova aba\)/,
        })
      ).toHaveAttribute('href', 'https://linkedin.com/in/luna');
      expect(
        within(dialog).getByRole('link', {
          name: /GitHub.*\(abre em nova aba\)/,
        })
      ).toHaveAttribute('href', 'https://github.com/luna');
      expect(
        within(dialog).getByRole('link', { name: /E-mail/ })
      ).toHaveAttribute('href', 'mailto:luna@exemplo.com');
      expect(
        within(dialog).getByRole('button', {
          name: /Copiar link do portfólio/,
        })
      ).toBeInTheDocument();
    });

    it('sem e-mail liberado, o diálogo não mostra o e-mail', async () => {
      render(<PortfolioHeaderSection data={portfolio({ email: undefined })} />);

      const dialog = await openContact();

      expect(
        within(dialog).queryByRole('link', { name: /E-mail/ })
      ).not.toBeInTheDocument();
    });

    it('só com o e-mail, o botão aparece', async () => {
      render(
        <PortfolioHeaderSection
          data={portfolio({ github: undefined, linkedin: undefined })}
        />
      );

      const dialog = await openContact();

      expect(within(dialog).getAllByRole('link')).toHaveLength(1);
    });

    it('fecha com Esc e devolve o foco ao botão', async () => {
      render(<PortfolioHeaderSection data={portfolio()} />);
      await openContact();

      await userEvent.keyboard('{Escape}');

      await waitFor(() =>
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      );
      expect(
        screen.getByRole('button', { name: 'Entre em contato' })
      ).toHaveFocus();
    });

    it('fecha pelo botão Fechar', async () => {
      render(<PortfolioHeaderSection data={portfolio()} />);
      const dialog = await openContact();

      await userEvent.click(
        within(dialog).getByRole('button', { name: 'Fechar' })
      );

      await waitFor(() =>
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      );
    });

    it('copia o link do portfólio e avisa', async () => {
      writeText.mockResolvedValue(undefined);
      render(<PortfolioHeaderSection data={portfolio()} />);
      const dialog = await openContact();

      await userEvent.click(
        within(dialog).getByRole('button', {
          name: /Copiar link do portfólio/,
        })
      );

      expect(writeText).toHaveBeenCalledWith(
        `${window.location.origin}/portfolio/luna-dev`
      );
      expect(toast.success).toHaveBeenCalledWith('Link do portfólio copiado.');
      await waitFor(() =>
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      );
    });

    it('avisa quando não consegue copiar', async () => {
      writeText.mockRejectedValue(new Error('sem permissão'));
      render(<PortfolioHeaderSection data={portfolio()} />);
      const dialog = await openContact();

      await userEvent.click(
        within(dialog).getByRole('button', {
          name: /Copiar link do portfólio/,
        })
      );

      await waitFor(() =>
        expect(toast.error).toHaveBeenCalledWith(
          'Não foi possível copiar o link. Copie da barra de endereço.'
        )
      );
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
  });
});
