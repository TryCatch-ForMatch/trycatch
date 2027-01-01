import {
  fireEvent,
  render,
  screen,
  within,
  waitFor,
} from '@testing-library/react';
import { SidebarProvider } from '@/Context/SidebarContextOpenClose';
import { DashboardHeader } from '@/components/Dashboard/Header/Header';
import { Navbar } from '@/components/Dashboard/Navbar/Navbar';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import { createQueryWrapper } from '../../hooks/query-wrapper';

jest.mock('@/lib/axios/axiosTryCatch', () => ({
  apiTryCatch: { get: jest.fn() },
}));

jest.mock('next/navigation', () => ({
  usePathname: () => '/dashboard',
}));

jest.mock('next-auth/react', () => ({
  signOut: jest.fn(),
}));

const mockedGet = apiTryCatch.get as jest.Mock;

function renderDashboardNav() {
  const { Wrapper } = createQueryWrapper();

  return render(
    <SidebarProvider>
      <DashboardHeader />
      <Navbar />
    </SidebarProvider>,
    { wrapper: Wrapper }
  );
}

describe('Navbar — gaveta mobile (#1118)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedGet.mockResolvedValue({
      data: {
        id: 'user-1',
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        avatar: null,
      },
    });
  });

  it('abre a gaveta pelo botão "Abrir menu" e exibe os itens e "Dúvidas Frequentes"', async () => {
    renderDashboardNav();

    const trigger = screen.getByRole('button', { name: 'Abrir menu' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(trigger);

    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const dialog = await screen.findByRole('dialog');
    expect(await within(dialog).findByText('Ada Lovelace')).toBeInTheDocument();
    expect(
      within(dialog).getByRole('link', { name: 'Projetos' })
    ).toBeInTheDocument();
    expect(
      within(dialog).getByRole('link', { name: 'Dúvidas Frequentes' })
    ).toBeInTheDocument();
  });

  it('fecha a gaveta ao pressionar Esc e devolve o foco ao botão', async () => {
    renderDashboardNav();

    const trigger = screen.getByRole('button', { name: 'Abrir menu' });
    trigger.focus();
    fireEvent.click(trigger);

    const dialog = await screen.findByRole('dialog');
    fireEvent.keyDown(dialog, { key: 'Escape' });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await waitFor(() => {
      expect(trigger).toHaveFocus();
    });
  });

  it('fecha a gaveta ao clicar em um item de navegação', async () => {
    renderDashboardNav();

    const trigger = screen.getByRole('button', { name: 'Abrir menu' });
    fireEvent.click(trigger);

    const dialog = await screen.findByRole('dialog');
    fireEvent.click(within(dialog).getByRole('link', { name: 'Projetos' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('fecha a gaveta ao clicar no botão de fechar', async () => {
    renderDashboardNav();

    const trigger = screen.getByRole('button', { name: 'Abrir menu' });
    fireEvent.click(trigger);

    const dialog = await screen.findByRole('dialog');
    fireEvent.click(
      within(dialog).getByRole('button', { name: /fechar menu/i })
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });
});
