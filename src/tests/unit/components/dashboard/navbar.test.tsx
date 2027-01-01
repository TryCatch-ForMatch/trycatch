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
  useSidebar: () => ({
    isOpen: false,
    toggleSidebar: jest.fn(),
    isMobileOpen: false,
    setIsMobileOpen: jest.fn(),
  }),
}));

const mockedGet = apiTryCatch.get as jest.Mock;

const me = {
  id: 'user-1',
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  avatar: 'https://res.cloudinary.com/demo/image/upload/v1/avatars/user-1.png',
};

const NEW_AVATAR =
  'https://res.cloudinary.com/demo/image/upload/v2/avatars/user-1.png';

// O next/image troca o `src` por `/_next/image?url=<endereço codificado>`.
const imageSource = (alt: string) =>
  decodeURIComponent(screen.getByAltText(alt).getAttribute('src') ?? '');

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

  it('sem foto, mostra as iniciais do nome (#1211)', async () => {
    mockedGet.mockResolvedValue({ data: { ...me, avatar: null } });

    renderNavbar();

    expect(await screen.findByText('Ada Lovelace')).toBeInTheDocument();
    expect(screen.queryByAltText('Ada Lovelace')).not.toBeInTheDocument();
    expect(screen.getByText('AL')).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: 'Ada Lovelace' })
    ).toBeInTheDocument();
  });

  it('atualiza quando o perfil é salvo', async () => {
    mockedGet.mockResolvedValue({ data: me });
    const { queryClient } = renderNavbar();
    expect(await screen.findByText('Ada Lovelace')).toBeInTheDocument();
    expect(imageSource('Ada Lovelace')).toContain(me.avatar);

    mockedGet.mockResolvedValue({
      data: { ...me, name: 'Ada King', avatar: NEW_AVATAR },
    });
    await act(() =>
      queryClient.invalidateQueries({ queryKey: queryKeys.currentUser })
    );

    expect(await screen.findByText('Ada King')).toBeInTheDocument();
    expect(imageSource('Ada King')).toContain(NEW_AVATAR);
    expect(imageSource('Ada King')).not.toContain(me.avatar);
  });
});
