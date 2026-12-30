import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PortfolioTeamProjectsSection } from '@/components/Portfolio/sections/PortfolioTeamProjectsSection';
import { formatMonthYear } from '@/components/Portfolio/sections/PortfolioProjectCard';
import type {
  PortfolioProject,
  PortfolioPublicResponse,
} from '@/types/portfolio.types';

const portfolio = (projects?: PortfolioProject[]): PortfolioPublicResponse => ({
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

const done = project({ projectId: 'p1', projectName: 'Agenda Solidária' });
const doing = project({
  projectId: 'p2',
  projectName: 'Horta Comunitária',
  status: 'EM_ANDAMENTO',
});
const done2 = project({ projectId: 'p3', projectName: 'Banco de Livros' });

const projectNames = () =>
  screen
    .getAllByRole('heading', { level: 3 })
    .map((heading) => heading.textContent);

describe('PortfolioTeamProjectsSection (#1193)', () => {
  it('não mostra nada sem projetos ou com os projetos ocultos', () => {
    const { container, rerender } = render(
      <PortfolioTeamProjectsSection data={portfolio([])} />
    );
    expect(container).toBeEmptyDOMElement();

    rerender(<PortfolioTeamProjectsSection data={portfolio()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('mostra os projetos de um status só numa lista, na ordem do servidor', () => {
    render(<PortfolioTeamProjectsSection data={portfolio([done2, done])} />);

    expect(
      screen.getByRole('heading', { level: 2, name: 'Projetos em equipe' })
    ).toBeInTheDocument();
    expect(projectNames()).toEqual(['Banco de Livros', 'Agenda Solidária']);
  });

  it('não mostra projeto em busca de equipe', () => {
    render(
      <PortfolioTeamProjectsSection
        data={portfolio([
          done,
          project({ projectId: 'p9', projectName: 'Novo', status: 'BUSCANDO' }),
        ])}
      />
    );

    expect(screen.queryByText('Novo')).not.toBeInTheDocument();
  });

  it('separa por status em duas abas, com a contagem, abrindo nos concluídos', async () => {
    const user = userEvent.setup();
    render(
      <PortfolioTeamProjectsSection data={portfolio([doing, done, done2])} />
    );

    const tablist = screen.getByRole('tablist', { name: 'Filtrar projetos' });
    expect(
      within(tablist)
        .getAllByRole('tab')
        .map((tab) => tab.textContent)
    ).toEqual(['Concluídos (2)', 'Em andamento (1)']);
    expect(screen.getByRole('tab', { name: 'Concluídos (2)' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    expect(projectNames()).toEqual(['Agenda Solidária', 'Banco de Livros']);

    await user.click(screen.getByRole('tab', { name: 'Em andamento (1)' }));
    expect(projectNames()).toEqual(['Horta Comunitária']);
  });

  it('troca de aba pelo teclado', async () => {
    const user = userEvent.setup();
    render(<PortfolioTeamProjectsSection data={portfolio([doing, done])} />);

    await user.click(screen.getByRole('tab', { name: 'Concluídos (1)' }));
    await user.keyboard('{ArrowRight}');

    expect(
      screen.getByRole('tab', { name: 'Em andamento (1)' })
    ).toHaveAttribute('aria-selected', 'true');
    expect(projectNames()).toEqual(['Horta Comunitária']);
  });

  it('sem os dois status, não mostra o filtro', () => {
    render(<PortfolioTeamProjectsSection data={portfolio([done, done2])} />);

    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
    expect(projectNames()).toHaveLength(2);
  });

  it('mostra status, atuação, as tecnologias que a pessoa usou e equipe no cartão', () => {
    render(
      <PortfolioTeamProjectsSection
        data={portfolio([
          project({
            stacks: [
              { stackId: 's1', stackName: 'Frontend' },
              { stackId: 's2', stackName: 'Design' },
            ],
            skills: ['CSS', 'Next.js', 'React'],
            contribution: {
              skills: [
                { id: 'next', name: 'Next.js' },
                { id: 'react', name: 'React' },
              ],
            },
            teamSize: 4,
          }),
        ])}
      />
    );

    const card = screen.getByRole('article');
    expect(within(card).getByText('Concluído')).toBeInTheDocument();
    expect(card).toHaveTextContent('Atuação: Frontend, Design');
    expect(within(card).getByText('Tecnologias que usou')).toBeInTheDocument();
    const skills = within(card).getByRole('list', {
      name: 'Tecnologias que usou no projeto Agenda Solidária',
    });
    expect(
      within(skills)
        .getAllByRole('listitem')
        .map((item) => item.textContent)
    ).toEqual(['Next.js', 'React']);
    // As tecnologias do projeto que a pessoa não marcou não aparecem.
    expect(within(card).queryByText('CSS')).not.toBeInTheDocument();
    expect(card).toHaveTextContent('Equipe: 4 pessoas');
  });

  it('sem tecnologia marcada, o cartão não mostra tecnologias (#1194)', () => {
    render(
      <PortfolioTeamProjectsSection
        data={portfolio([project({ skills: ['CSS', 'React'] })])}
      />
    );

    expect(screen.queryByText('Tecnologias que usou')).not.toBeInTheDocument();
    expect(screen.queryByText('CSS')).not.toBeInTheDocument();
  });

  it('projeto em andamento não mostra tecnologias (#1194)', () => {
    render(
      <PortfolioTeamProjectsSection
        data={portfolio([
          project({
            status: 'EM_ANDAMENTO',
            skills: ['React'],
            contribution: { skills: [{ id: 'react', name: 'React' }] },
          }),
        ])}
      />
    );

    expect(screen.queryByText('Tecnologias que usou')).not.toBeInTheDocument();
    expect(screen.queryByText('React')).not.toBeInTheDocument();
  });

  it('equipe de uma pessoa fica no singular', () => {
    render(<PortfolioTeamProjectsSection data={portfolio([done])} />);

    expect(screen.getByRole('article')).toHaveTextContent('Equipe: 1 pessoa');
  });
});

describe('datas no cartão do projeto (#1148, #1188)', () => {
  it('projeto concluído mostra o mês em que foi concluído', () => {
    render(
      <PortfolioTeamProjectsSection
        data={portfolio([project({ completedAt: '2025-03-15T12:00:00.000Z' })])}
      />
    );

    const date = screen.getByText('Mar/2025');
    expect(date).toHaveTextContent('Concluído em Mar/2025');
    expect(date).toHaveAttribute('datetime', '2025-03-15T12:00:00.000Z');
  });

  it('projeto em andamento mostra desde quando está em produção', () => {
    render(
      <PortfolioTeamProjectsSection
        data={portfolio([
          project({
            status: 'EM_ANDAMENTO',
            startedAt: '2026-01-10T12:00:00.000Z',
          }),
        ])}
      />
    );

    expect(screen.getByText('Desde Jan/2026')).toBeInTheDocument();
    expect(screen.getByText('Em andamento')).toBeInTheDocument();
  });

  it('sem data registrada, não mostra data nem prazo', () => {
    render(
      <PortfolioTeamProjectsSection
        data={portfolio([
          project(),
          project({ projectId: 'p2', status: 'EM_ANDAMENTO' }),
        ])}
      />
    );

    expect(screen.queryByText(/\/\d{4}/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Prazo/)).not.toBeInTheDocument();
  });

  it('usa o mês de Brasília, mesmo perto da virada do mês', () => {
    expect(formatMonthYear('2026-04-01T02:00:00.000Z')).toBe('Mar/2026');
    expect(formatMonthYear('2026-12-15T12:00:00.000Z')).toBe('Dez/2026');
  });

  it('mostra a contribuição escrita pela pessoa, com as quebras de linha (#1194)', () => {
    render(
      <PortfolioTeamProjectsSection
        data={portfolio([
          project({
            contribution: {
              text: 'Fiz o login.\nE os testes.',
              skills: [{ id: 'react', name: 'React' }],
            },
          }),
        ])}
      />
    );

    expect(
      screen.getByRole('heading', { level: 4, name: 'Contribuição no projeto' })
    ).toBeInTheDocument();
    const text = screen.getByText(/Fiz o login\./);
    expect(text.textContent).toBe('Fiz o login.\nE os testes.');
    expect(text).toHaveClass('whitespace-pre-line');
  });

  it('sem texto, não mostra o bloco de contribuição, mesmo com skills marcadas', () => {
    render(
      <PortfolioTeamProjectsSection
        data={portfolio([
          project({
            contribution: { skills: [{ id: 'react', name: 'React' }] },
          }),
        ])}
      />
    );

    expect(
      screen.queryByText('Contribuição no projeto')
    ).not.toBeInTheDocument();
  });
});
