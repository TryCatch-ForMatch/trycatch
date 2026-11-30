import { render, screen, within } from '@testing-library/react';
import { UserProjects } from '@/components/Dashboard/UserProjects';
import type { ProjectSummaryType } from '@/types/interface/team-project';

const project = (
  overrides: Partial<ProjectSummaryType>
): ProjectSummaryType => ({
  id: 'project-1',
  name: 'Projeto',
  description: 'Descrição',
  deadline: '2026-12-31T00:00:00.000Z',
  status: 'EM_ANDAMENTO',
  skills: [],
  stacksFilled: 1,
  stacksTotal: 2,
  ...overrides,
});

describe('UserProjects', () => {
  it('mostra o estado vazio com caminhos para participar', () => {
    render(
      <UserProjects projects={{ createdProjects: [], joinedProjects: [] }} />
    );

    expect(
      screen.getByText(/ainda não participa de nenhum projeto/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /ver projetos abertos/i })
    ).toHaveAttribute('href', '/dashboard/team-projects');
    expect(
      screen.getByRole('link', { name: /cadastrar projeto/i })
    ).toHaveAttribute('href', '/dashboard/team-projects/new');
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument();
  });

  it('agrupa os projetos por status e não renderiza grupo vazio', () => {
    render(
      <UserProjects
        projects={{
          createdProjects: [
            project({ id: 'p1', name: 'Projeto Aberto', status: 'BUSCANDO' }),
          ],
          joinedProjects: [
            project({
              id: 'p2',
              name: 'Projeto Em Produção',
              status: 'EM_ANDAMENTO',
            }),
          ],
        }}
      />
    );

    const headings = screen
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.textContent);
    expect(headings).toEqual(['Abertos', 'Em produção']);

    const abertos = screen.getByRole('region', { name: 'Abertos' });
    expect(within(abertos).getByText('Projeto Aberto')).toBeInTheDocument();
    expect(
      within(abertos).queryByText('Projeto Em Produção')
    ).not.toBeInTheDocument();
  });

  it('indica se a pessoa criou ou assumiu o projeto', () => {
    render(
      <UserProjects
        projects={{
          createdProjects: [project({ id: 'p1', name: 'Meu Projeto' })],
          joinedProjects: [
            project({ id: 'p2', name: 'Projeto de Outra Pessoa' }),
          ],
        }}
      />
    );

    const items = screen.getAllByRole('listitem');
    expect(within(items[0]).getByText('Criado por você')).toBeInTheDocument();
    expect(within(items[0]).getByText('Meu Projeto')).toBeInTheDocument();
    expect(within(items[1]).getByText('Assumido por você')).toBeInTheDocument();
  });

  it('leva cada projeto à página de detalhes', () => {
    render(
      <UserProjects
        projects={{
          createdProjects: [project({ id: 'p1', name: 'Meu Projeto' })],
          joinedProjects: [],
        }}
      />
    );

    expect(screen.getByRole('link', { name: /meu projeto/i })).toHaveAttribute(
      'href',
      '/dashboard/team-projects/p1'
    );
  });
});
