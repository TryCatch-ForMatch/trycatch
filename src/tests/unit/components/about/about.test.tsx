import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import About from '@/components/layout/About/About';

describe('Página Sobre (About)', () => {
  afterEach(() => {
    window.history.replaceState(null, '', '/');
  });

  it('renderiza um único título principal (h1) e os títulos das três seções', () => {
    render(<About />);

    const mainHeadings = screen.getAllByRole('heading', { level: 1 });
    expect(mainHeadings).toHaveLength(1);
    expect(mainHeadings[0]).toHaveTextContent(/sobre o trycatch/i);

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: /projetos que ganham equipe/i,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: /colaboração por habilidades/i,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: /da ideia até a entrega final/i,
      })
    ).toBeInTheDocument();
  });

  it('mantém as âncoras #projetos, #equipes e #entrega associadas às seções', () => {
    render(<About />);

    const projetosSection = screen.getByRole('region', {
      name: /projetos que ganham equipe/i,
    });
    const equipesSection = screen.getByRole('region', {
      name: /colaboração por habilidades/i,
    });
    const entregaSection = screen.getByRole('region', {
      name: /da ideia até a entrega final/i,
    });

    expect(projetosSection).toHaveAttribute('id', 'projetos');
    expect(equipesSection).toHaveAttribute('id', 'equipes');
    expect(entregaSection).toHaveAttribute('id', 'entrega');
  });

  it('apresenta chamadas para ação únicas, públicas e com caminhos iniciados por /', () => {
    render(<About />);

    const inviteLink = screen.getByRole('link', {
      name: /fazer parte da comunidade/i,
    });
    const portfoliosLink = screen.getByRole('link', {
      name: /portfólios/i,
    });
    const contactLink = screen.getByRole('link', {
      name: /mais informações/i,
    });

    expect(inviteLink).toHaveAttribute('href', '/invite-request');
    expect(portfoliosLink).toHaveAttribute('href', '/portfolios');
    expect(contactLink).toHaveAttribute('href', '/contact');

    const allLinks = screen.getAllByRole('link');
    allLinks.forEach((link) => {
      const href = link.getAttribute('href') ?? '';
      expect(href.startsWith('/')).toBe(true);
      expect(href).not.toContain('/dashboard');
    });
  });

  it('destaca o cartão correspondente à âncora da URL', () => {
    window.history.replaceState(null, '', '/about#entrega');
    render(<About />);

    const entregaButton = screen.getByRole('button', {
      name: /da ideia até a entrega final/i,
    });
    const projetosButton = screen.getByRole('button', {
      name: /projetos que ganham equipe/i,
    });

    expect(entregaButton).toHaveAttribute('aria-pressed', 'true');
    expect(projetosButton).toHaveAttribute('aria-pressed', 'false');
  });

  it('permite alternar o cartão destacado pelo botão de forma acessível', async () => {
    const user = userEvent.setup();
    render(<About />);

    const projetosButton = screen.getByRole('button', {
      name: /projetos que ganham equipe/i,
    });
    const equipesButton = screen.getByRole('button', {
      name: /colaboração por habilidades/i,
    });

    expect(projetosButton).toHaveAttribute('aria-pressed', 'true');
    expect(equipesButton).toHaveAttribute('aria-pressed', 'false');

    await user.click(equipesButton);

    expect(equipesButton).toHaveAttribute('aria-pressed', 'true');
    expect(projetosButton).toHaveAttribute('aria-pressed', 'false');
  });
});
