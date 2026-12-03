import { act, render, screen } from '@testing-library/react';
import { Navbar } from '@/components/Dashboard/Navbar/Navbar';
import { queryKeys } from '@/hooks/api/query-keys';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import { createQueryWrapper } from '../../hooks/query-wrapper';

jest.mock('@/lib/axios/axiosTryCatch', () => ({
  apiTryCatch: { get: jest.fn() },
}));

jest.mock('next/navigation', () => ({
  usePathname: () => '/dashboard',
}));

jest.mock('@/Context/SidebarContextOpenClose', () => ({
  useSidebar: () => ({ isOpen: false, toggleSidebar: jest.fn() }),
}));

const mockedGet = apiTryCatch.get as jest.Mock;

const me = {
  id: 'user-1',
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  avatar: 'https://res.cloudinary.com/demo/image/upload/v1/avatars/user-1.png',
};

function renderNavbar() {
  const { queryClient, Wrapper } = createQueryWrapper();
  render(<Navbar />, { wrapper: Wrapper });
  return { queryClient };
}

describe('Navbar — quem está logado', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('mostra foto, nome e e-mail vindos de /user/me', async () => {
    mockedGet.mockResolvedValue({ data: me });

    renderNavbar();

    expect(await screen.findByText('Ada Lovelace')).toBeInTheDocument();
    expect(screen.getByText('ada@example.com')).toBeInTheDocument();
    expect(screen.getByAltText('Ada Lovelace')).toBeInTheDocument();
    expect(mockedGet).toHaveBeenCalledWith('/user/me');
  });

  it('mostra o ícone padrão enquanto os dados carregam', () => {
    mockedGet.mockReturnValue(new Promise(() => {}));

    renderNavbar();

    expect(screen.getByRole('link', { name: 'Meu perfil' })).toHaveAttribute(
      'href',
      '/dashboard/profile'
    );
    expect(screen.queryByRole('img', { name: /ada/i })).not.toBeInTheDocument();
  });

  it('mostra o ícone padrão quando a pessoa não tem foto', async () => {
    mockedGet.mockResolvedValue({ data: { ...me, avatar: undefined } });

    renderNavbar();

    expect(await screen.findByText('Ada Lovelace')).toBeInTheDocument();
    expect(screen.queryByAltText('Ada Lovelace')).not.toBeInTheDocument();
  });

  it('atualiza quando o perfil é salvo', async () => {
    mockedGet.mockResolvedValue({ data: me });
    const { queryClient } = renderNavbar();
    expect(await screen.findByText('Ada Lovelace')).toBeInTheDocument();

    mockedGet.mockResolvedValue({
      data: {
        ...me,
        name: 'Ada King',
        avatar:
          'https://res.cloudinary.com/demo/image/upload/v2/avatars/user-1.png',
      },
    });
    await act(() =>
      queryClient.invalidateQueries({ queryKey: queryKeys.currentUser })
    );

    expect(await screen.findByText('Ada King')).toBeInTheDocument();
    expect(screen.getByAltText('Ada King')).toBeInTheDocument();
  });
});
