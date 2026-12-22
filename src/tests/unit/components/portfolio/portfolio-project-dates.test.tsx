import { render, screen } from '@testing-library/react';
import { PortfolioProjectSectionInProgress } from '@/components/Portfolio/sections/PortfolioProjectSectionInProgress';
import { PortfolioProjectsSection } from '@/components/Portfolio/sections/PortfolioProjectsSection';
import type {
  PortfolioProject,
  PortfolioPublicResponse,
} from '@/types/portfolio.types';

const portfolio = (projects: PortfolioProject[]): PortfolioPublicResponse => ({
  username: 'ada',
  name: 'Ada Lovelace',
  bio: null,
  avatar: null,
  skills: [],
  projects,
});

const project = (
  overrides: Partial<PortfolioProject> = {}
): PortfolioProject => ({
  projectId: 'p1',
  projectName: 'Agenda Solidária',
  description: 'Agenda para ONGs',
  status: 'CONCLUIDO',
  github: null,
  siteUrl: null,
  stacks: [],
  teamSize: 1,
  skills: [],
  ...overrides,
});

describe('datas no cartão do projeto (#1148)', () => {
  it('projeto concluído mostra o mês em que foi concluído', () => {
    render(
      <PortfolioProjectsSection
        data={portfolio([project({ completedAt: '2025-03-15T12:00:00.000Z' })])}
      />
    );

    expect(screen.getByText(/Concluído em/)).toHaveTextContent(
      /Concluído em mar\.? de 2025/
    );
  });

  it('projeto concluído sem data registrada não mostra data', () => {
    render(<PortfolioProjectsSection data={portfolio([project()])} />);

    expect(screen.getByText('Agenda Solidária')).toBeInTheDocument();
    expect(screen.queryByText(/Concluído em/)).not.toBeInTheDocument();
  });

  it('projeto em andamento não mostra prazo nem data', () => {
    render(
      <PortfolioProjectSectionInProgress
        data={portfolio([project({ status: 'EM_ANDAMENTO' })])}
      />
    );

    expect(screen.getByText('Agenda Solidária')).toBeInTheDocument();
    expect(screen.queryByText(/Prazo em/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Concluído em/)).not.toBeInTheDocument();
  });
});
