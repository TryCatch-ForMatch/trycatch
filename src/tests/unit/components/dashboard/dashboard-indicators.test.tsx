import { render, screen, within } from '@testing-library/react';

import { DashboardIndicators } from '@/components/Dashboard/MemberDashboard';
import type { DashboardSummary } from '@/lib/dashboard.service';

const summary = (
  overrides: Partial<DashboardSummary> = {}
): DashboardSummary => ({
  projectsInProgress: 2,
  projectsCompleted: 3,
  behaviors: { count: 5, projects: 2 },
  portfolioPublic: true,
  ...overrides,
});

describe('DashboardIndicators (#1159)', () => {
  it('mostra os quatro indicadores numa lista com título para leitor de tela', () => {
    render(<DashboardIndicators summary={summary()} />);

    const region = screen.getByRole('region', { name: 'Resumo' });
    expect(within(region).getAllByRole('listitem')).toHaveLength(4);
    expect(screen.getByText('Projetos em andamento')).toBeInTheDocument();
    expect(screen.getByText('Projetos concluídos')).toBeInTheDocument();
    expect(screen.getByText('Comportamentos reconhecidos')).toBeInTheDocument();
    expect(screen.getByText('Portfólio')).toBeInTheDocument();
  });

  it('lê cada contagem como frase completa', () => {
    render(<DashboardIndicators summary={summary()} />);

    expect(screen.getByText('2 projetos em andamento.')).toBeInTheDocument();
    expect(screen.getByText('3 projetos concluídos.')).toBeInTheDocument();
    expect(
      screen.getByText('5 comportamentos reconhecidos em 2 projetos.')
    ).toBeInTheDocument();
    expect(screen.getByText('Seu portfólio está público.')).toBeInTheDocument();
  });

  it('usa o singular com um só item', () => {
    render(
      <DashboardIndicators
        summary={summary({
          projectsInProgress: 1,
          projectsCompleted: 1,
          behaviors: { count: 1, projects: 1 },
        })}
      />
    );

    expect(screen.getByText('1 projeto em andamento.')).toBeInTheDocument();
    expect(screen.getByText('1 projeto concluído.')).toBeInTheDocument();
    expect(
      screen.getByText('1 comportamento reconhecido em 1 projeto.')
    ).toBeInTheDocument();
    expect(screen.getByText('ativo')).toBeInTheDocument();
    expect(screen.getByText('Em 1 projeto')).toBeInTheDocument();
  });

  it('sem comportamento reconhecido, explica quando eles aparecem', () => {
    render(
      <DashboardIndicators
        summary={summary({ behaviors: { count: 0, projects: 0 } })}
      />
    );

    expect(
      screen.getByText('Nenhum comportamento reconhecido ainda.')
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Aparecem quando uma avaliação liberada reconhecer um comportamento seu'
      )
    ).toBeInTheDocument();
  });

  it('mostra o portfólio privado e o link para configurar, sem percentual', () => {
    render(
      <DashboardIndicators summary={summary({ portfolioPublic: false })} />
    );

    expect(screen.getByText('Seu portfólio está privado.')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Configurar portfólio' })
    ).toHaveAttribute('href', '/dashboard/portfolio');
    expect(screen.queryByText(/%/)).not.toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it('não chama comportamentos de selos', () => {
    render(<DashboardIndicators summary={summary()} />);

    expect(screen.queryByText(/selo/i)).not.toBeInTheDocument();
  });
});
