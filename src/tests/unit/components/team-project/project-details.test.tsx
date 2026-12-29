import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProjectDetails } from '@/components/Dashboard/TeamProject/ProjectDetails';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useProjectDetails } from '@/hooks/api/useProjects';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import { toast } from 'sonner';
import type { ProjectDetailsType } from '@/types/interface/team-project';

jest.mock('@/hooks/useCurrentUser', () => ({ useCurrentUser: jest.fn() }));
jest.mock('@/hooks/api/useProjects', () => ({
  useProjectDetails: jest.fn(),
  useInvalidateProjects: () => jest.fn(),
}));
jest.mock('@/lib/axios/axiosTryCatch', () => ({
  apiTryCatch: { patch: jest.fn(), post: jest.fn(), delete: jest.fn() },
}));
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
}));
jest.mock('sonner', () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));
// O controle de designação tem teste próprio; aqui basta disparar o onAssign.
jest.mock('@/components/Dashboard/TeamProject/AssignStackControl', () => ({
  AssignStackControl: ({
    stackName,
    onAssign,
  }: {
    stackName: string;
    onAssign: (userId: string) => void;
  }) => (
    <button type="button" onClick={() => onAssign('user-9')}>
      Designar {stackName}
    </button>
  ),
}));

const freeStack = {
  id: 'ps1',
  stackId: 'st1',
  name: 'Frontend',
  percentage: 50,
  takenBy: null,
};

const takenStack = {
  id: 'ps2',
  stackId: 'st2',
  name: 'Backend',
  percentage: 50,
  takenBy: { id: 'user-3', name: 'Ana', avatar: null, stackTakenId: 'tk1' },
};

const project = (
  status: ProjectDetailsType['status'] = 'EM_ANDAMENTO',
  stacks: ProjectDetailsType['stacks'] = [takenStack]
): ProjectDetailsType => ({
  id: 'p1',
  name: 'Projeto X',
  description: 'Descrição',
  status,
  deadline: '2026-12-31T00:00:00.000Z',
  totalValue: 0,
  github: null,
  owner: { id: 'owner-1', name: 'Dona', avatar: null },
  skills: [],
  stacks,
});

function renderAs(
  user: { id: string; role: 'ADMIN' | 'USER' | 'MENTOR' } | null,
  details = project()
) {
  (useCurrentUser as jest.Mock).mockReturnValue(
    user ? { ...user, name: 'Pessoa', email: 'p@exemplo.com' } : null
  );
  (useProjectDetails as jest.Mock).mockReturnValue({
    project: details,
    isLoading: false,
    isError: false,
    isRefetching: false,
    refetch: jest.fn(),
  });
  render(<ProjectDetails projectId="p1" />);
}

const completeButton = () =>
  screen.queryByRole('button', { name: /marcar como conclu/i });

describe('ProjectDetails — concluir projeto (#945)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('mostra o botão para o owner com o projeto em andamento', () => {
    renderAs({ id: 'owner-1', role: 'USER' });

    expect(completeButton()).toBeInTheDocument();
  });

  it('mostra o botão para o ADMIN, mesmo sem ser o owner', () => {
    renderAs({ id: 'admin-1', role: 'ADMIN' });

    expect(completeButton()).toBeInTheDocument();
  });

  it('não mostra o botão para quem não é owner nem ADMIN', () => {
    renderAs({ id: 'user-2', role: 'USER' });

    expect(completeButton()).not.toBeInTheDocument();
  });

  it('não mostra o botão para o ADMIN fora de EM_ANDAMENTO', () => {
    renderAs({ id: 'admin-1', role: 'ADMIN' }, project('BUSCANDO'));

    expect(completeButton()).not.toBeInTheDocument();
  });

  it('o ADMIN conclui pela mesma rota do owner', async () => {
    const user = userEvent.setup();
    (apiTryCatch.patch as jest.Mock).mockResolvedValue({ data: {} });
    renderAs({ id: 'admin-1', role: 'ADMIN' });

    await user.click(completeButton()!);

    expect(apiTryCatch.patch).toHaveBeenCalledWith('/team-project/user', {
      id: 'p1',
      status: 'CONCLUIDO',
    });
  });
});

describe('ProjectDetails — iniciar produção', () => {
  beforeEach(() => jest.clearAllMocks());

  const startButton = () =>
    screen.queryByRole('button', { name: /iniciar produção/i });
  const openWithTeam = () => project('BUSCANDO', [freeStack, takenStack]);

  it('mostra o botão para o owner com alguém na equipe', () => {
    renderAs({ id: 'owner-1', role: 'USER' }, openWithTeam());

    expect(startButton()).toBeInTheDocument();
  });

  it('mostra o botão para o ADMIN, mesmo sem ser o owner', () => {
    renderAs({ id: 'admin-1', role: 'ADMIN' }, openWithTeam());

    expect(startButton()).toBeInTheDocument();
  });

  it('não mostra o botão para quem não é owner nem ADMIN', () => {
    renderAs({ id: 'user-2', role: 'USER' }, openWithTeam());

    expect(startButton()).not.toBeInTheDocument();
  });

  it('não mostra o botão sem nenhuma stack assumida', () => {
    renderAs({ id: 'owner-1', role: 'USER' }, project('BUSCANDO', [freeStack]));

    expect(startButton()).not.toBeInTheDocument();
  });

  it('não mostra o botão com o projeto já em produção', () => {
    renderAs({ id: 'owner-1', role: 'USER' });

    expect(startButton()).not.toBeInTheDocument();
  });

  it('inicia a produção pela rota de status', async () => {
    const user = userEvent.setup();
    (apiTryCatch.patch as jest.Mock).mockResolvedValue({ data: {} });
    renderAs({ id: 'owner-1', role: 'USER' }, openWithTeam());

    await user.click(startButton()!);

    expect(apiTryCatch.patch).toHaveBeenCalledWith('/team-project/user', {
      id: 'p1',
      status: 'EM_ANDAMENTO',
    });
  });

  it('avisa o erro da API quando não consegue iniciar', async () => {
    const user = userEvent.setup();
    (apiTryCatch.patch as jest.Mock).mockRejectedValue(new Error('falhou'));
    renderAs({ id: 'owner-1', role: 'USER' }, openWithTeam());

    await user.click(startButton()!);

    expect(toast.error).toHaveBeenCalledWith('Erro ao iniciar a produção');
  });
});

describe('ProjectDetails — concluir com stacks vagas', () => {
  beforeEach(() => jest.clearAllMocks());

  const inProductionWithVacancy = () =>
    project('EM_ANDAMENTO', [freeStack, takenStack]);

  it('esconde o botão e orienta o owner a remover as vagas em Editar', () => {
    renderAs({ id: 'owner-1', role: 'USER' }, inProductionWithVacancy());

    expect(completeButton()).not.toBeInTheDocument();
    expect(
      screen.getByText(/há 1 stack vaga\. para concluir, remova-as em editar/i)
    ).toBeInTheDocument();
  });

  it('para o ADMIN, explica que quem criou o projeto remove as vagas', () => {
    renderAs(
      { id: 'admin-1', role: 'ADMIN' },
      project('EM_ANDAMENTO', [freeStack, { ...freeStack, id: 'ps3' }])
    );

    expect(
      screen.getByText(
        /há 2 stacks vagas\. para concluir, quem criou o projeto/i
      )
    ).toBeInTheDocument();
  });

  it('não mostra o aviso para quem não é owner nem ADMIN', () => {
    renderAs({ id: 'user-2', role: 'USER' }, inProductionWithVacancy());

    expect(screen.queryByText(/stack vaga/i)).not.toBeInTheDocument();
  });
});

describe('ProjectDetails — designar stack (#1010)', () => {
  beforeEach(() => jest.clearAllMocks());

  const assignButton = () =>
    screen.queryByRole('button', { name: 'Designar Frontend' });

  it('o ADMIN vê a designação na stack livre', () => {
    renderAs(
      { id: 'admin-1', role: 'ADMIN' },
      project('BUSCANDO', [freeStack])
    );

    expect(assignButton()).toBeInTheDocument();
  });

  it('quem não é ADMIN não vê a designação', () => {
    renderAs({ id: 'owner-1', role: 'USER' }, project('BUSCANDO', [freeStack]));

    expect(assignButton()).not.toBeInTheDocument();
  });

  it('em projeto concluído, nem o ADMIN vê a designação', () => {
    renderAs(
      { id: 'admin-1', role: 'ADMIN' },
      project('CONCLUIDO', [freeStack])
    );

    expect(assignButton()).not.toBeInTheDocument();
  });

  it('designa enviando a pessoa escolhida para a rota da stack', async () => {
    const user = userEvent.setup();
    (apiTryCatch.post as jest.Mock).mockResolvedValue({ data: {} });
    renderAs(
      { id: 'admin-1', role: 'ADMIN' },
      project('BUSCANDO', [freeStack])
    );

    await user.click(assignButton()!);

    expect(apiTryCatch.post).toHaveBeenCalledWith('/stack-taken', {
      projectId: 'p1',
      projectStackId: 'ps1',
      stackId: 'st1',
      userId: 'user-9',
    });
  });

  describe('ProjectDetails — sem valor e sem percentual', () => {
    it('não mostra o valor do projeto nem o percentual das stacks', () => {
      renderAs(
        { id: 'owner-1', role: 'USER' },
        { ...project('BUSCANDO', [freeStack, takenStack]), totalValue: 5000 }
      );

      expect(screen.queryByText(/R\$/)).not.toBeInTheDocument();
      expect(screen.queryByText(/% do projeto/)).not.toBeInTheDocument();
    });
  });

  describe('links do projeto (#1147)', () => {
    it('mostra o projeto publicado ao lado do repositório, em nova aba', () => {
      renderAs(
        { id: 'user-3', role: 'USER' },
        {
          ...project(),
          siteUrl: 'https://agenda.dev',
          github: 'https://github.com/org/agenda',
        }
      );

      const site = screen.getByRole('link', {
        name: 'Link do projeto (abre em nova aba)',
      });
      expect(site).toHaveAttribute('href', 'https://agenda.dev');
      expect(site).toHaveAttribute('target', '_blank');
      expect(site).toHaveAttribute('rel', 'noopener noreferrer');
      expect(
        screen.getByRole('link', { name: 'Repositório (abre em nova aba)' })
      ).toHaveAttribute('href', 'https://github.com/org/agenda');
    });

    it('não mostra os links que não foram cadastrados', () => {
      renderAs({ id: 'user-3', role: 'USER' });

      expect(
        screen.queryByRole('link', { name: /Link do projeto|Repositório/ })
      ).not.toBeInTheDocument();
    });
  });
});
describe('ProjectDetails — mensagens de erro das stacks (#849)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('mostra a mensagem da API quando falha ao assumir uma stack', async () => {
    const user = userEvent.setup();
    (apiTryCatch.post as jest.Mock).mockRejectedValue({
      isAxiosError: true,
      response: {
        data: { message: 'Esta stack já foi assumida.' },
      },
    });

    renderAs({ id: 'user-2', role: 'USER' }, project('BUSCANDO', [freeStack]));

    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(toast.error).toHaveBeenCalledWith('Esta stack já foi assumida.');
  });

  it('mostra a mensagem da API quando falha ao liberar uma stack', async () => {
    const user = userEvent.setup();
    (apiTryCatch.delete as jest.Mock).mockRejectedValue({
      isAxiosError: true,
      response: {
        data: { message: 'Não foi possível liberar esta stack.' },
      },
    });

    renderAs({ id: 'user-3', role: 'USER' });

    await user.click(screen.getByRole('button', { name: 'Sair' }));

    expect(toast.error).toHaveBeenCalledWith(
      'Não foi possível liberar esta stack.'
    );
  });
});
