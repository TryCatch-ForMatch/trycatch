import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';
import { ContributionsCard } from '@/app/(private)/dashboard/portfolio/ContributionsCard';
import { useContributions } from '@/hooks/api/useContributions';
import { contributionInputSchema } from '@/lib/validations/contribution.schema';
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

  it('lista os em andamento só pelo nome, depois dos concluídos, com a explicação', () => {
    mockHook({
      projects: [
        completed(),
        inProgress,
        { ...inProgress, projectId: 'p3', projectName: 'Banco de Livros' },
      ],
    });
    render(<ContributionsCard />);

    expect(
      within(screen.getByRole('list', { name: 'Projetos concluídos' }))
        .getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent)
    ).toEqual(['Agenda Solidária']);

    expect(
      screen.getByRole('heading', { level: 3, name: 'Em andamento' })
    ).toBeInTheDocument();
    const doing = screen.getByRole('list', { name: 'Projetos em andamento' });
    expect(
      within(doing)
        .getAllByRole('listitem')
        .map((item) => item.textContent)
    ).toEqual(['Horta Comunitária,', 'Banco de Livros']);
    expect(
      screen.getByText(
        'O espaço para contar o que você fez abre quando o projeto for concluído.'
      )
    ).toBeInTheDocument();
    // Só o concluído tem formulário.
    expect(screen.getAllByRole('textbox')).toHaveLength(1);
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

  it('salva só as tecnologias, sem texto, com um corpo que a API aceita', async () => {
    const user = userEvent.setup();
    const { saveContribution } = mockHook({
      projects: [
        completed({
          text: 'Fiz o login.',
          skillIds: [],
          updatedAt: '2026-12-22T10:00:00.000Z',
        }),
      ],
    });
    render(<ContributionsCard />);

    const form = projectForm('Agenda Solidária');
    await user.clear(within(form).getByLabelText('Sua contribuição'));
    await user.click(within(form).getByRole('checkbox', { name: 'React' }));
    await user.click(within(form).getByRole('button', { name: 'Salvar' }));

    const body = (saveContribution as jest.Mock).mock.calls[0][1];
    expect(body).toEqual({ text: '', skillIds: ['react'] });
    // A rota valida o corpo de novo com o mesmo schema.
    expect(contributionInputSchema.safeParse(body).success).toBe(true);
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

  it('ao corrigir o texto, o erro sai do campo', async () => {
    const user = userEvent.setup();
    mockHook({ projects: [completed()] });
    render(<ContributionsCard />);

    const form = projectForm('Agenda Solidária');
    const field = within(form).getByLabelText('Sua contribuição');
    await user.click(field);
    await user.paste('a'.repeat(401));
    await user.click(within(form).getByRole('button', { name: 'Salvar' }));
    expect(field).toHaveAttribute('aria-invalid', 'true');

    await user.type(field, '{Backspace}');

    expect(field).toHaveAttribute('aria-invalid', 'false');
    expect(
      screen.queryByText('Use no máximo 400 caracteres.')
    ).not.toBeInTheDocument();
  });

  it('desabilita o texto e as tecnologias enquanto salva', async () => {
    const user = userEvent.setup();
    let finish: () => void = () => {};
    mockHook({
      projects: [completed()],
      saveContribution: jest.fn(
        () =>
          new Promise((resolve) => {
            finish = () =>
              resolve({
                data: {
                  projectId: 'p1',
                  text: 'Fiz.',
                  skillIds: [],
                  updatedAt: '2026-12-30T10:00:00.000Z',
                },
              });
          })
      ),
    });
    render(<ContributionsCard />);

    const form = projectForm('Agenda Solidária');
    await user.type(within(form).getByLabelText('Sua contribuição'), 'Fiz.');
    await user.click(within(form).getByRole('button', { name: 'Salvar' }));

    expect(within(form).getByLabelText('Sua contribuição')).toBeDisabled();
    expect(
      within(form).getByRole('checkbox', { name: 'React' })
    ).toBeDisabled();

    await act(async () => finish());
    expect(within(form).getByLabelText('Sua contribuição')).toBeEnabled();
  });

  it('não envia a tecnologia que saiu do projeto com a tela aberta', async () => {
    const user = userEvent.setup();
    const saved = completed({
      text: 'Fiz o login.',
      skillIds: ['react'],
      updatedAt: '2026-12-22T10:00:00.000Z',
    });
    const { saveContribution } = mockHook({ projects: [saved] });
    const { rerender } = render(<ContributionsCard />);

    const field = within(projectForm('Agenda Solidária')).getByLabelText(
      'Sua contribuição'
    );
    await user.type(field, ' E o cadastro.');

    // A equipe tirou React do projeto; a nova busca chega com a tela aberta.
    mockHook({
      projects: [
        {
          ...saved,
          availableSkills: [{ id: 'css', name: 'CSS' }],
          skillIds: [],
        },
      ],
      saveContribution,
    });
    rerender(<ContributionsCard />);

    const form = projectForm('Agenda Solidária');
    expect(
      within(form).queryByRole('checkbox', { name: 'React' })
    ).not.toBeInTheDocument();
    expect(within(form).getByLabelText('Sua contribuição')).toHaveValue(
      'Fiz o login. E o cadastro.'
    );
    await user.click(within(form).getByRole('button', { name: 'Salvar' }));

    expect(saveContribution).toHaveBeenCalledWith('p1', {
      text: 'Fiz o login. E o cadastro.',
      skillIds: [],
    });
  });

  it('sem edição, mostra os dados novos de uma nova busca', () => {
    mockHook({ projects: [completed({ text: 'Antes.' })] });
    const { rerender } = render(<ContributionsCard />);

    mockHook({
      projects: [
        completed({
          text: 'Depois.',
          skillIds: ['css'],
          updatedAt: '2026-12-29T10:00:00.000Z',
        }),
      ],
    });
    rerender(<ContributionsCard />);

    const form = projectForm('Agenda Solidária');
    expect(within(form).getByLabelText('Sua contribuição')).toHaveValue(
      'Depois.'
    );
    expect(within(form).getByRole('checkbox', { name: 'CSS' })).toBeChecked();
  });
});
