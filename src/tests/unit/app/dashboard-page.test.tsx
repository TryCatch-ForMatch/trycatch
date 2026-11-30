/**
 * @jest-environment node
 */

import DashboardPage from '@/app/(private)/dashboard/page';
import { checkAuth } from '@/lib/check-auth';
import { getUserProjects } from '@/lib/dashboard.service';
import { redirect } from 'next/navigation';

jest.mock('@/lib/check-auth', () => ({
  checkAuth: jest.fn(),
}));

jest.mock('@/lib/dashboard.service', () => ({
  getUserProjects: jest.fn(),
}));

jest.mock('next/navigation', () => ({
  redirect: jest.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT ${url}`);
  }),
}));

const authorize = (role: string) =>
  (checkAuth as jest.Mock).mockResolvedValue({
    authorized: true,
    session: { user: { id: 'user-1', name: 'Ada Lovelace', role } },
  });

describe('DashboardPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('redireciona para o login quem não tem sessão', async () => {
    (checkAuth as jest.Mock).mockResolvedValue({ authorized: false });

    await expect(DashboardPage()).rejects.toThrow('NEXT_REDIRECT /login');
    expect(getUserProjects).not.toHaveBeenCalled();
  });

  it('redireciona administradores para o painel administrativo', async () => {
    authorize('ADMIN');

    await expect(DashboardPage()).rejects.toThrow(
      'NEXT_REDIRECT /dashboard/admin-page'
    );
    expect(getUserProjects).not.toHaveBeenCalled();
  });

  it.each(['USER', 'MENTOR'])(
    'busca só os projetos da própria pessoa (%s)',
    async (role) => {
      authorize(role);
      (getUserProjects as jest.Mock).mockResolvedValue({
        createdProjects: [],
        joinedProjects: [],
      });

      await DashboardPage();

      expect(redirect).not.toHaveBeenCalled();
      expect(getUserProjects).toHaveBeenCalledWith('user-1');
    }
  );
});
