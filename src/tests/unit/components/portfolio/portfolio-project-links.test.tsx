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
  deadline: '2026-12-31T00:00:00.000Z',
  status: 'CONCLUIDO',
  github: null,
  siteUrl: null,
  stacks: [],
  ...overrides,
});

describe.each([
  ['concluídos', PortfolioProjectsSection, 'CONCLUIDO'],
  ['em andamento', PortfolioProjectSectionInProgress, 'EM_ANDAMENTO'],
] as const)('links do cartão — projetos %s (#1147)', (_, Section, status) => {
  it('mostra o projeto publicado e o repositório, em nova aba', () => {
    render(
      <Section
        data={portfolio([
          project({
            status,
            siteUrl: 'https://agenda.dev',
            github: 'https://github.com/org/agenda',
          }),
        ])}
      />
    );

    const site = screen.getByRole('link', {
      name: 'Link do projeto: Agenda Solidária, abre em nova aba',
    });
    const repo = screen.getByRole('link', {
      name: 'Repositório: Agenda Solidária, abre em nova aba',
    });

    expect(site).toHaveAttribute('href', 'https://agenda.dev');
    expect(repo).toHaveAttribute('href', 'https://github.com/org/agenda');
    for (const link of [site, repo]) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  it('mostra só o link preenchido', () => {
    render(
      <Section
        data={portfolio([
          project({ status, github: 'https://github.com/org/agenda' }),
        ])}
      />
    );

    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(
      screen.getByRole('link', { name: /^Repositório/ })
    ).toBeInTheDocument();
  });

  it('não mostra links quando nenhum foi cadastrado', () => {
    render(<Section data={portfolio([project({ status })])} />);

    expect(screen.queryAllByRole('link')).toHaveLength(0);
  });
});
