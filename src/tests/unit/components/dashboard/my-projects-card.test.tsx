import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';
import { MyProjectsCard } from '@/components/Dashboard/MemberDashboard';
import { PROJECTS_PER_TAB } from '@/components/Dashboard/MemberDashboard/MyProjectsCard';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import type { UserProjects } from '@/lib/dashboard.service';
import type { OpenVacancies } from '@/lib/open-vacancies.service';
import type { ProjectSummaryType } from '@/types/interface/team-project';

const refresh = jest.fn();
const invalidateProjects = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ refresh }),
}));
jest.mock('@/hooks/api/useProjects', () => ({
  useInvalidateProjects: () => invalidateProjects,
}));
jest.mock('@/lib/axios/axiosTryCatch', () => ({
  apiTryCatch: { post: jest.fn() },
}));
jest.mock('sonner', () => ({
  toast: { error: jest.fn(), success: jest.fn() },
}));

const project = (
  overrides: Partial<ProjectSummaryType> = {}
): ProjectSummaryType => ({
  id: 'p1',
  name: 'Agenda Solidária',
  description: 'Agenda para ONGs',
  deadline: '2026-12-31T00:00:00.000Z',
  status: 'EM_ANDAMENTO',
  skills: [{ id: 's1', name: 'React', iconUrl: null }],
  stacksFilled: 2,
  stacksTotal: 3,
  github: null,
  siteUrl: null,
  completedAt: null,
  myStacks: [],
  ...overrides,
});

const noProjects: UserProjects = { createdProjects: [], joinedProjects: [] };

const vacancies: OpenVacancies = {
  items: [
    {
      projectStackId: 'ps-1',
      stackId: 'stack-1',
      stackName: 'Back-end',
      projectId: 'p9',
      projectName: 'Horta Comunitária',
      projectDescription: 'Mapa de hortas',
      deadline: '2027-03-01T00:00:00.000Z',
    },
  ],
  total: 1,
};

async function openTab(name: RegExp) {
  await userEvent.click(screen.getByRole('tab', { name }));
}

describe('MyProjectsCard (#1160, #1199)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('mostra as abas com a contagem lida por extenso', () => {
    render(
      <MyProjectsCard
        projects={{
          createdProjects: [project({ id: 'a' })],
          joinedProjects: [project({ id: 'b', status: 'CONCLUIDO' })],
        }}
        vacancies={{ ...vacancies, total: 4 }}
      />
    );

    expect(
      screen.getByRole('heading', { level: 2, name: 'Projetos' })
    ).toBeInTheDocument();
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      expect.stringContaining('Meus projetos, 1 projeto'),
      expect.stringContaining('Em andamento, 0 projetos'),
      expect.stringContaining('Concluídos, 1 projeto'),
      expect.stringContaining('Vagas abertas, 4 vagas'),
    ]);
    expect(
      screen.getByRole('tab', { name: 'Meus projetos, 1 projeto' })
    ).toHaveAttribute('aria-selected', 'true');
  });

  it('abre em Em andamento quando a pessoa não criou projeto', () => {
    render(
      <MyProjectsCard
        projects={{ createdProjects: [], joinedProjects: [project()] }}
        vacancies={null}
      />
    );

    expect(
      screen.getByRole('tab', { name: 'Em andamento, 1 projeto' })
    ).toHaveAttribute('aria-selected', 'true');
  });

  it('cada projeto aparece numa aba só', async () => {
    render(
      <MyProjectsCard
        projects={{
          createdProjects: [
            project({ id: 'c1', name: 'Meu ativo' }),
            project({ id: 'c2', name: 'Meu concluído', status: 'CONCLUIDO' }),
          ],
          joinedProjects: [
            project({ id: 'j1', name: 'Equipe ativa' }),
            project({ id: 'j2', name: 'Equipe entregue', status: 'CONCLUIDO' }),
          ],
        }}
        vacancies={null}
      />
    );

    const names = () =>
      screen
        .getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent);

    expect(names()).toEqual(['Meu ativo', 'Meu concluído']);

    await openTab(/Em andamento/);
    expect(names()).toEqual(['Equipe ativa']);

    await openTab(/Concluídos/);
    expect(names()).toEqual(['Equipe entregue']);
  });

  it('meus projetos mostra os ativos antes dos concluídos', () => {
    render(
      <MyProjectsCard
        projects={{
          createdProjects: [
            project({ id: 'c1', name: 'Entregue', status: 'CONCLUIDO' }),
            project({ id: 'c2', name: 'Buscando', status: 'BUSCANDO' }),
            project({ id: 'c3', name: 'Andando' }),
          ],
          joinedProjects: [],
        }}
        vacancies={null}
      />
    );

    expect(
      screen
        .getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent)
    ).toEqual(['Buscando', 'Andando', 'Entregue']);
    expect(screen.getByText('Concluído')).toBeInTheDocument();
  });

  it('em andamento mostra stack assumida, equipe, prazo, tecnologias e links', () => {
    render(
      <MyProjectsCard
        projects={{
          createdProjects: [],
          joinedProjects: [
            project({
              myStacks: ['Front-end'],
              github: 'https://github.com/org/agenda',
            }),
          ],
        }}
        vacancies={null}
      />
    );

    const [item] = screen.getAllByRole('listitem');
    expect(
      within(item).getByRole('heading', { level: 3, name: 'Agenda Solidária' })
    ).toBeInTheDocument();
    expect(within(item).getByText('Front-end')).toBeInTheDocument();
    expect(within(item).getByText('2/3 vagas')).toBeInTheDocument();
    expect(within(item).getByText('Dez/2026')).toBeInTheDocument();
    expect(within(item).getByText('React')).toBeInTheDocument();
    expect(
      within(item).getByRole('link', { name: 'Ver projeto' })
    ).toHaveAttribute('href', '/dashboard/team-projects/p1');

    const github = within(item).getByRole('link', {
      name: 'GitHub (abre em nova aba)',
    });
    expect(github).toHaveAttribute('href', 'https://github.com/org/agenda');
    expect(github).toHaveAttribute('target', '_blank');
    expect(github).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('meus projetos mostra o projeto que busca equipe, com as vagas que faltam', () => {
    render(
      <MyProjectsCard
        projects={{
          createdProjects: [
            project({ status: 'BUSCANDO', stacksFilled: 1, stacksTotal: 3 }),
          ],
          joinedProjects: [],
        }}
        vacancies={null}
      />
    );

    expect(screen.getByText('1/3 vagas')).toBeInTheDocument();
    expect(screen.getByText('2 vagas abertas')).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /GitHub/ })
    ).not.toBeInTheDocument();
  });

  it('concluídos mostram papel, data de entrega e os links externos', async () => {
    render(
      <MyProjectsCard
        projects={{
          createdProjects: [],
          joinedProjects: [
            project({
              status: 'CONCLUIDO',
              myStacks: ['Back-end'],
              completedAt: '2026-11-30T15:00:00.000Z',
              siteUrl: 'https://agenda.dev',
              github: 'https://github.com/org/agenda',
            }),
          ],
        }}
        vacancies={null}
      />
    );

    await openTab(/Concluídos/);

    expect(screen.getByText('Back-end')).toBeInTheDocument();
    expect(screen.getByText('Nov/2026')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Link do projeto (abre em nova aba)' })
    ).toHaveAttribute('href', 'https://agenda.dev');
    expect(
      screen.getByRole('link', { name: 'Repositório (abre em nova aba)' })
    ).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('concluído sem link externo leva à página do projeto', async () => {
    render(
      <MyProjectsCard
        projects={{
          createdProjects: [],
          joinedProjects: [project({ status: 'CONCLUIDO' })],
        }}
        vacancies={null}
      />
    );

    await openTab(/Concluídos/);

    expect(screen.getByText('Concluído')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver projeto' })).toHaveAttribute(
      'href',
      '/dashboard/team-projects/p1'
    );
  });

  it('mostra estado vazio com caminho em cada aba', async () => {
    render(
      <MyProjectsCard
        projects={noProjects}
        vacancies={{ items: [], total: 0 }}
      />
    );

    const paths = () => [
      screen.getByRole('link', { name: 'Ver projetos abertos' }),
      screen.getByRole('link', { name: 'Cadastrar projeto' }),
    ];

    expect(
      screen.getByText(/Nenhum projeto em andamento por aqui/)
    ).toBeInTheDocument();
    expect(paths()).toHaveLength(2);

    await openTab(/Meus projetos/);
    expect(
      screen.getByText(/Os projetos que você cadastrar aparecem aqui/)
    ).toBeInTheDocument();
    expect(paths()).toHaveLength(2);

    await openTab(/Concluídos/);
    expect(
      screen.getByText(/Os projetos que você entregar/)
    ).toBeInTheDocument();
    expect(paths()).toHaveLength(2);

    await openTab(/Vagas abertas/);
    expect(
      screen.getByText(/Não há vagas abertas para você agora/)
    ).toBeInTheDocument();
    expect(paths()).toHaveLength(2);
  });

  it('não mostra a aba de vagas quando a busca falhou', () => {
    render(<MyProjectsCard projects={noProjects} vacancies={null} />);

    expect(
      screen.queryByRole('tab', { name: /Vagas abertas/ })
    ).not.toBeInTheDocument();
  });

  it('leva à listagem quando há mais vagas do que as mostradas', async () => {
    render(
      <MyProjectsCard
        projects={noProjects}
        vacancies={{ ...vacancies, total: 5 }}
      />
    );

    await openTab(/Vagas abertas/);

    expect(
      screen.getByRole('link', { name: 'Ver todos os projetos abertos' })
    ).toHaveAttribute('href', '/dashboard/team-projects');
  });

  it('mostra a descrição do projeto', () => {
    render(
      <MyProjectsCard
        projects={{ createdProjects: [project()], joinedProjects: [] }}
        vacancies={null}
      />
    );

    expect(screen.getByText('Agenda para ONGs')).toBeInTheDocument();
  });

  it('mostra até 3 projetos por aba e leva à listagem para ver os outros', () => {
    const many = Array.from({ length: PROJECTS_PER_TAB + 1 }, (_, index) =>
      project({ id: `p${index}`, name: `Projeto ${index}` })
    );
    render(
      <MyProjectsCard
        projects={{ createdProjects: many, joinedProjects: [] }}
        vacancies={null}
      />
    );

    expect(
      screen.getByRole('tab', { name: 'Meus projetos, 4 projetos' })
    ).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(
      PROJECTS_PER_TAB
    );
    expect(
      screen.getByRole('link', { name: 'Ver todos os projetos' })
    ).toHaveAttribute('href', '/dashboard/team-projects');
  });

  it('com até 3 projetos, não mostra "Ver todos os projetos"', () => {
    render(
      <MyProjectsCard
        projects={{ createdProjects: [project()], joinedProjects: [] }}
        vacancies={null}
      />
    );

    expect(
      screen.queryByRole('link', { name: 'Ver todos os projetos' })
    ).not.toBeInTheDocument();
  });

  describe('assumir vaga', () => {
    async function confirmTake() {
      render(<MyProjectsCard projects={noProjects} vacancies={vacancies} />);
      await openTab(/Vagas abertas/);

      expect(screen.getByText('Horta Comunitária')).toBeInTheDocument();
      expect(screen.getByText('Back-end')).toBeInTheDocument();
      expect(screen.getByText(/Mapa de hortas · Prazo:/)).toBeInTheDocument();
      expect(screen.getByText(/Mar\/2027/)).toBeInTheDocument();

      await userEvent.click(
        screen.getByRole('button', { name: 'Assumir vaga' })
      );
      const dialog = await screen.findByRole('alertdialog');
      expect(
        within(dialog).getByText('Assumir a vaga de Back-end?')
      ).toBeInTheDocument();
      return dialog;
    }

    it('pede confirmação e não envia nada se a pessoa cancelar', async () => {
      const dialog = await confirmTake();

      await userEvent.click(
        within(dialog).getByRole('button', { name: 'Cancelar' })
      );

      expect(apiTryCatch.post).not.toHaveBeenCalled();
    });

    it('assume a vaga e atualiza a lista', async () => {
      (apiTryCatch.post as jest.Mock).mockResolvedValue({
        data: { message: 'Stack assumida com sucesso.' },
      });
      const dialog = await confirmTake();

      await userEvent.click(
        within(dialog).getByRole('button', { name: 'Assumir vaga' })
      );

      await waitFor(() =>
        expect(toast.success).toHaveBeenCalledWith(
          'Stack assumida com sucesso.'
        )
      );
      expect(apiTryCatch.post).toHaveBeenCalledWith('/stack-taken', {
        projectId: 'p9',
        projectStackId: 'ps-1',
        stackId: 'stack-1',
      });
      expect(invalidateProjects).toHaveBeenCalled();
      expect(refresh).toHaveBeenCalled();
    });

    it('mostra a mensagem da API quando não consegue assumir', async () => {
      (apiTryCatch.post as jest.Mock).mockRejectedValue({
        isAxiosError: true,
        response: { data: { message: 'Esta stack já foi assumida.' } },
      });
      const dialog = await confirmTake();

      await userEvent.click(
        within(dialog).getByRole('button', { name: 'Assumir vaga' })
      );

      await waitFor(() =>
        expect(toast.error).toHaveBeenCalledWith('Esta stack já foi assumida.')
      );
      expect(refresh).not.toHaveBeenCalled();
    });
  });
});
