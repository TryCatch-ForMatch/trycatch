import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm, type UseFormReturn } from 'react-hook-form';
import DashboardPortfolioClient from '@/app/(private)/dashboard/portfolio/DashboardPortfolioClient';
import type { PortfolioFormData } from '@/lib/validations/portfolio.schema';

const onSubmit = jest.fn();
const mockForm: { current: UseFormReturn<PortfolioFormData> | null } = {
  current: null,
};

jest.mock('@/hooks/api/usePortfolioSettings', () => ({
  usePortfolioSettings: () => {
    // O formulário real, para o layout ler e gravar os valores de verdade.
    const form = useForm<PortfolioFormData>({
      defaultValues: {
        userName: 'ada',
        bio: 'Olá',
        headline: 'Dev',
        github: '',
        linkedin: '',
        skills: ['s1'],
        portfolioPublic: true,
        showEmail: false,
        showGithub: true,
        showLinkedin: true,
        showProjects: true,
        showCertificates: true,
        showFeedback: false,
      },
    });
    mockForm.current = form;

    return {
      form,
      username: 'ada',
      isLoading: false,
      isError: false,
      error: null,
      refetch: jest.fn(),
      isSaving: false,
      onSubmit,
    };
  },
}));

jest.mock('@/hooks/api/useSkills', () => ({
  useSkills: () => ({
    allSkills: [
      { id: 's1', name: 'React', normalizedName: 'react' },
      { id: 's2', name: 'Node.js', normalizedName: 'nodejs' },
    ],
    registerSkills: jest.fn(),
  }),
}));

// Os cartões de certificados e de contribuição têm testes próprios.
jest.mock('@/app/(private)/dashboard/portfolio/CertificatesCard', () => ({
  CertificatesCard: () => <section aria-label="Certificados (mock)" />,
}));
jest.mock('@/app/(private)/dashboard/portfolio/ContributionsCard', () => ({
  ContributionsCard: () => <section aria-label="Contribuição (mock)" />,
}));

describe('DashboardPortfolioClient (layout #1006)', () => {
  it('mostra o cabeçalho com o link do portfólio e o botão de salvar', () => {
    render(<DashboardPortfolioClient />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Meu portfólio' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Ver portfólio (abre em nova aba)' })
    ).toHaveAttribute('href', '/portfolio/ada');
    expect(
      screen.getByRole('button', { name: 'Salvar alterações' })
    ).toBeDisabled();
  });

  it('dá a cada cartão um título h2', () => {
    render(<DashboardPortfolioClient />);

    const titles = screen
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.textContent);
    expect(titles).toEqual([
      'Dados pessoais',
      'Skills',
      'Visibilidade do portfólio',
      'O que exibir no portfólio',
    ]);
  });

  it('mostra o endereço público e o contador da bio', () => {
    render(<DashboardPortfolioClient />);

    expect(screen.getByText('/portfolio/ada')).toBeInTheDocument();
    expect(screen.getByText('3/500 caracteres')).toBeInTheDocument();
  });

  it('tem o campo Título profissional com contador (#1190)', async () => {
    render(<DashboardPortfolioClient />);

    const field = screen.getByRole('textbox', { name: 'Título profissional' });
    expect(field).toHaveValue('Dev');
    expect(screen.getByText('3/80 caracteres')).toBeInTheDocument();

    await userEvent.type(field, 'eloper');

    expect(screen.getByText('9/80 caracteres')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Salvar alterações' })
    ).toBeEnabled();
  });

  it('edita o nome de usuário e avisa que o link atual deixa de funcionar (#618)', async () => {
    const user = userEvent.setup();
    render(<DashboardPortfolioClient />);

    const field = screen.getByRole('textbox', { name: 'Nome de usuário' });
    expect(field).toHaveValue('ada');
    expect(screen.queryByText(/deixa de funcionar/)).not.toBeInTheDocument();

    await user.type(field, '-dev');

    expect(field).toHaveAccessibleDescription(
      /o link \/portfolio\/ada deixa de funcionar/
    );
    expect(
      screen.getByRole('link', { name: 'Ver portfólio (abre em nova aba)' })
    ).toHaveAttribute('href', '/portfolio/ada');
    expect(
      screen.getByRole('button', { name: 'Salvar alterações' })
    ).toBeEnabled();
  });

  it('liga a mensagem de erro do nome de usuário ao campo (#618)', async () => {
    const user = userEvent.setup();
    render(<DashboardPortfolioClient />);

    const field = screen.getByRole('textbox', { name: 'Nome de usuário' });
    expect(field).not.toHaveAccessibleDescription(/já está em uso/);

    await user.clear(field);
    await user.type(field, 'ana');
    act(() => {
      mockForm.current?.setError('userName', {
        message: 'Este nome de usuário já está em uso. Escolha outro.',
      });
    });

    expect(field).toHaveAttribute('aria-invalid', 'true');
    expect(field).toHaveAccessibleDescription(
      expect.stringContaining(
        'Este nome de usuário já está em uso. Escolha outro.'
      )
    );
  });

  it('deixa o cartão de certificados fora do formulário do portfólio', () => {
    render(<DashboardPortfolioClient />);

    const form = screen.getByRole('form', { name: 'Dados do portfólio' });
    expect(
      within(form).queryByLabelText('Certificados (mock)')
    ).not.toBeInTheDocument();
    expect(screen.getByLabelText('Certificados (mock)')).toBeInTheDocument();
  });

  it('adiciona skill pela pílula e habilita o salvar', async () => {
    const user = userEvent.setup();
    render(<DashboardPortfolioClient />);

    expect(
      within(
        screen.getByRole('list', { name: 'Skills selecionadas' })
      ).getByText('React')
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Adicionar Node.js' }));

    expect(
      within(
        screen.getByRole('list', { name: 'Skills selecionadas' })
      ).getByText('Node.js')
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Salvar alterações' })
    ).toBeEnabled();
  });

  it('liga a exibição do feedback pelo switch', async () => {
    const user = userEvent.setup();
    render(<DashboardPortfolioClient />);

    const toggle = screen.getByRole('switch', { name: 'Feedback recebido' });
    expect(toggle).not.toBeChecked();

    await user.click(toggle);

    expect(toggle).toBeChecked();
    expect(
      screen.getByText(
        'Exibir o que as equipes reconhecem e escreveram sobre você'
      )
    ).toBeInTheDocument();
  });
});
