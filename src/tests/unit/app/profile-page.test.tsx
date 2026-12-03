import { render, screen, waitFor } from '@testing-library/react';
import { toast } from 'sonner';
import ProfilePage from '@/app/(private)/dashboard/profile/page';
import { useMe } from '@/hooks/api/useMe';

jest.mock('@/hooks/api/useMe', () => ({
  useMe: jest.fn(),
}));

jest.mock('@/components/Dashboard/User', () => ({
  UserEdit: ({ user }: { user: { name: string } }) => (
    <p>Formulário de {user.name}</p>
  ),
  DeleteAccountButton: () => <button type="button">Excluir conta</button>,
}));

jest.mock('sonner', () => ({
  toast: { error: jest.fn() },
}));

const mockedUseMe = useMe as jest.Mock;

const me = { id: 'user-1', name: 'Ada Lovelace', email: 'ada@example.com' };

describe('ProfilePage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('mostra o carregamento enquanto busca os dados', () => {
    mockedUseMe.mockReturnValue({ user: null, isLoading: true, error: null });

    render(<ProfilePage />);

    expect(screen.getByText('Carregando perfil...')).toBeInTheDocument();
  });

  it('mostra o formulário com os dados de quem está logado', () => {
    mockedUseMe.mockReturnValue({ user: me, isLoading: false, error: null });

    render(<ProfilePage />);

    expect(
      screen.getByRole('heading', { name: 'Meu Perfil' })
    ).toBeInTheDocument();
    expect(screen.getByText('Formulário de Ada Lovelace')).toBeInTheDocument();
    expect(toast.error).not.toHaveBeenCalled();
  });

  it('mostra o erro na tela e no aviso quando a busca falha', async () => {
    mockedUseMe.mockReturnValue({
      user: null,
      isLoading: false,
      error: new Error('Falhou'),
    });

    render(<ProfilePage />);

    expect(screen.getByText('Erro ao buscar usuário')).toBeInTheDocument();
    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('Erro ao buscar usuário')
    );
  });

  it('mantém o formulário quando uma nova busca falha com dados em mãos', async () => {
    mockedUseMe.mockReturnValue({
      user: me,
      isLoading: false,
      error: new Error('Falhou'),
    });

    render(<ProfilePage />);

    expect(screen.getByText('Formulário de Ada Lovelace')).toBeInTheDocument();
    expect(
      screen.queryByText('Erro ao buscar usuário', {
        selector: 'p.text-destructive',
      })
    ).not.toBeInTheDocument();
    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('Erro ao buscar usuário')
    );
  });
});
