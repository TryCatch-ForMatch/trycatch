import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';
import { ContributionsCard } from '@/app/(private)/dashboard/portfolio/ContributionsCard';
import { useContributions } from '@/hooks/api/useContributions';
import type { MyProjectContribution } from '@/types/portfolio.types';

jest.mock('@/hooks/api/useContributions', () => ({
  useContributions: jest.fn(),
}));
jest.mock('sonner', () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));

const mockedUseContributions = useContributions as jest.Mock;

const completed = (
  overrides: Partial<MyProjectContribution> = {}
): MyProjectContribution => ({
  projectId: 'p1',
  projectName: 'Agenda Solidária',
  status: 'CONCLUIDO',
  availableSkills: [
    { id: 'css', name: 'CSS' },
    { id: 'react', name: 'React' },
  ],
  text: null,
  skillIds: [],
  updatedAt: null,
  ...overrides,
});

const inProgress: MyProjectContribution = {
  projectId: 'p2',
  projectName: 'Horta Comunitária',
  status: 'EM_ANDAMENTO',
  availableSkills: [],
  text: null,
  skillIds: [],
  updatedAt: null,
};

function mockHook(
  overrides: Partial<ReturnType<typeof useContributions>> = {}
) {
  const value = {
    projects: [],
    isLoading: false,
    isError: false,
    saveContribution: jest.fn().mockResolvedValue({
      message: 'Contribuição salva.',
      data: { text: 'Fiz o login.' },
    }),
    deleteContribution: jest
      .fn()
      .mockResolvedValue({ message: 'Contribuição apagada.' }),
    ...overrides,
  };
  mockedUseContributions.mockReturnValue(value);
  return value;
}

const projectForm = (name: string) =>
  screen.getByRole('form', { name: `Contribuição em ${name}` });

beforeEach(() => jest.clearAllMocks());

describe('ContributionsCard (#1194)', () => {
  it('não mostra nada enquanto carrega', () => {
    mockHook({ isLoading: true });
    const { container } = render(<ContributionsCard />);

    expect(container).toBeEmptyDOMElement();
  });

  it('mostra o erro quando a busca falha', () => {
    mockHook({ isError: true });
    render(<ContributionsCard />);

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Erro ao carregar os projetos.'
    );
  });

  it('explica quando a pessoa ainda não tem projetos', () => {
    mockHook();
    render(<ContributionsCard />);

    expect(
      screen.getByText(
        'Quando você assumir uma stack em um projeto, ele aparece aqui.'
      )
    ).toBeInTheDocument();
  });

  it('mostra o projeto em andamento sem o espaço, com a explicação', () => {
    mockHook({ projects: [inProgress] });
    render(<ContributionsCard />);

    expect(
      screen.getByRole('heading', { level: 3, name: 'Horta Comunitária' })
    ).toBeInTheDocument();
    expect(screen.getByText('Em andamento')).toBeInTheDocument();
    expect(
      screen.getByText(
        'O espaço para contar o que você fez abre quando o projeto for concluído.'
      )
    ).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('preenche o texto e as tecnologias já salvos, com o contador', () => {
    mockHook({
      projects: [
        completed({
          text: 'Fiz o login.',
          skillIds: ['react'],
          updatedAt: '2026-12-22T10:00:00.000Z',
        }),
      ],
    });
    render(<ContributionsCard />);

    const form = projectForm('Agenda Solidária');
    expect(within(form).getByLabelText('Sua contribuição')).toHaveValue(
      'Fiz o login.'
    );
    expect(within(form).getByText('12/400 caracteres')).toBeInTheDocument();
    const skills = within(form).getByRole('group', {
      name: 'Em quais tecnologias você trabalhou?',
    });
    expect(
      within(skills).getByRole('checkbox', { name: 'React' })
    ).toBeChecked();
    expect(
      within(skills).getByRole('checkbox', { name: 'CSS' })
    ).not.toBeChecked();
  });

  it('só habilita Salvar depois de alguma mudança e salva texto e skills', async () => {
    const user = userEvent.setup();
    const { saveContribution } = mockHook({ projects: [completed()] });
    render(<ContributionsCard />);

    const form = projectForm('Agenda Solidária');
    const save = within(form).getByRole('button', { name: 'Salvar' });
    expect(save).toBeDisabled();

    await user.type(
      within(form).getByLabelText('Sua contribuição'),
      '  Fiz o login.  '
    );
    await user.click(within(form).getByRole('checkbox', { name: 'React' }));
    await user.click(save);

    expect(saveContribution).toHaveBeenCalledWith('p1', {
      text: 'Fiz o login.',
      skillIds: ['react'],
    });
    expect(toast.success).toHaveBeenCalledWith('Contribuição salva.');
    // O campo fica com o texto como foi salvo, sem os espaços das pontas.
    expect(within(form).getByLabelText('Sua contribuição')).toHaveValue(
      'Fiz o login.'
    );
  });

  it('o contador não conta os espaços das pontas, como a API', async () => {
    const user = userEvent.setup();
    mockHook({ projects: [completed()] });
    render(<ContributionsCard />);

    const form = projectForm('Agenda Solidária');
    await user.type(
      within(form).getByLabelText('Sua contribuição'),
      '  Fiz.  '
    );

    expect(within(form).getByText('4/400 caracteres')).toBeInTheDocument();
  });

  it('acima de 400 caracteres, mostra o erro no campo e não chama a API', async () => {
    const user = userEvent.setup();
    const { saveContribution } = mockHook({ projects: [completed()] });
    render(<ContributionsCard />);

    const form = projectForm('Agenda Solidária');
    const field = within(form).getByLabelText('Sua contribuição');
    await user.click(field);
    await user.paste('a'.repeat(401));
    await user.click(within(form).getByRole('button', { name: 'Salvar' }));

    expect(saveContribution).not.toHaveBeenCalled();
    expect(field).toHaveAttribute('aria-invalid', 'true');
    expect(field).toHaveAccessibleDescription('Use no máximo 400 caracteres.');
  });

  it('mostra a mensagem da API quando salvar falha', async () => {
    const user = userEvent.setup();
    mockHook({
      projects: [completed()],
      saveContribution: jest.fn().mockRejectedValue({
        isAxiosError: true,
        response: {
          status: 409,
          data: { message: 'O projeto ainda não foi concluído.' },
        },
      }),
    });
    render(<ContributionsCard />);

    const form = projectForm('Agenda Solidária');
    await user.type(within(form).getByLabelText('Sua contribuição'), 'Fiz.');
    await user.click(within(form).getByRole('button', { name: 'Salvar' }));

    expect(toast.error).toHaveBeenCalledWith(
      'O projeto ainda não foi concluído.'
    );
  });

  it('apaga a contribuição depois da confirmação', async () => {
    const user = userEvent.setup();
    const { deleteContribution } = mockHook({
      projects: [
        completed({
          text: 'Fiz o login.',
          skillIds: ['react'],
          updatedAt: '2026-12-22T10:00:00.000Z',
        }),
      ],
    });
    render(<ContributionsCard />);

    await user.click(
      within(projectForm('Agenda Solidária')).getByRole('button', {
        name: 'Apagar',
      })
    );
    const dialog = screen.getByRole('alertdialog');
    expect(dialog).toHaveTextContent(
      'O texto e as tecnologias marcadas em Agenda Solidária saem do seu portfólio.'
    );
    await user.click(within(dialog).getByRole('button', { name: 'Apagar' }));

    expect(deleteContribution).toHaveBeenCalledWith('p1');
    expect(toast.success).toHaveBeenCalledWith('Contribuição apagada.');
  });

  it('não mostra Apagar enquanto não há nada salvo', () => {
    mockHook({ projects: [completed()] });
    render(<ContributionsCard />);

    expect(
      screen.queryByRole('button', { name: 'Apagar' })
    ).not.toBeInTheDocument();
  });

  it('avisa quando o projeto não tem tecnologias cadastradas', () => {
    mockHook({ projects: [completed({ availableSkills: [] })] });
    render(<ContributionsCard />);

    expect(
      screen.getByText('Este projeto não tem tecnologias cadastradas.')
    ).toBeInTheDocument();
  });
});
