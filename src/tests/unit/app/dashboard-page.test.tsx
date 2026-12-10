/**
 * @jest-environment node
 */

import type { ReactElement } from 'react';
import DashboardPage from '@/app/(private)/dashboard/page';
import { FeedbackSummaryCard } from '@/components/Dashboard/Feedback/FeedbackSummaryCard';
import { PendingFeedbackNotice } from '@/components/Dashboard/Feedback/PendingFeedbackNotice';
import { checkAuth } from '@/lib/check-auth';
import { getUserProjects } from '@/lib/dashboard.service';
import { getPendingFeedback } from '@/lib/feedback-pending.service';
import { getFeedbackSummary } from '@/lib/feedback-summary.service';
import { logger } from '@/lib/logger';
import { redirect } from 'next/navigation';

jest.mock('@/lib/check-auth', () => ({
  checkAuth: jest.fn(),
}));

jest.mock('@/lib/dashboard.service', () => ({
  getUserProjects: jest.fn(),
}));

jest.mock('@/lib/feedback-pending.service', () => ({
  getPendingFeedback: jest.fn(),
}));

jest.mock('@/lib/feedback-summary.service', () => ({
  getFeedbackSummary: jest.fn(),
}));

jest.mock('@/lib/logger', () => ({
  logger: { error: jest.fn(), warn: jest.fn(), info: jest.fn() },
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

const noProjects = { createdProjects: [], joinedProjects: [] };

// Props do aviso de pendências dentro do que a página devolve.
function noticeProps(page: ReactElement<{ children: ReactElement[] }>) {
  const notice = page.props.children.find(
    (child) => child?.type === PendingFeedbackNotice
  );
  return notice?.props as { projects: unknown[] } | undefined;
}

// Props do cartão "Feedbacks" dentro do que a página devolve.
function summaryProps(page: ReactElement<{ children: ReactElement[] }>) {
  const card = page.props.children.find(
    (child) => child?.type === FeedbackSummaryCard
  );
  return card?.props as { summary: unknown } | undefined;
}

// Procura, na árvore devolvida pela página, o link para o painel administrativo.
function findAdminLink(node: unknown): boolean {
  if (Array.isArray(node)) return node.some(findAdminLink);
  if (!node || typeof node !== 'object') return false;
  const { props } = node as { props?: { href?: string; children?: unknown } };
  if (props?.href === '/dashboard/admin') return true;
  return findAdminLink(props?.children);
}

describe('DashboardPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getPendingFeedback as jest.Mock).mockResolvedValue([]);
    (getFeedbackSummary as jest.Mock).mockResolvedValue(null);
  });

  it('redireciona para o login quem não tem sessão', async () => {
    (checkAuth as jest.Mock).mockResolvedValue({ authorized: false });

    await expect(DashboardPage()).rejects.toThrow('NEXT_REDIRECT /login');
    expect(getUserProjects).not.toHaveBeenCalled();
    expect(getPendingFeedback).not.toHaveBeenCalled();
  });

  it.each(['USER', 'MENTOR', 'ADMIN'])(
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

  it('passa ao aviso as pendências da própria pessoa', async () => {
    authorize('USER');
    (getUserProjects as jest.Mock).mockResolvedValue(noProjects);
    const pending = [
      {
        projectId: 'p1',
        windowClosesAt: new Date('2026-12-15T15:00:00.000Z'),
        pending: [{ id: 'ana' }],
      },
    ];
    (getPendingFeedback as jest.Mock).mockResolvedValue(pending);

    const page = await DashboardPage();

    expect(getPendingFeedback).toHaveBeenCalledWith('user-1');
    expect(noticeProps(page)?.projects).toEqual(pending);
  });

  it('abre o dashboard sem o aviso quando a busca das pendências falha', async () => {
    authorize('USER');
    (getUserProjects as jest.Mock).mockResolvedValue(noProjects);
    (getPendingFeedback as jest.Mock).mockRejectedValue(
      new Error('Banco fora')
    );

    const page = await DashboardPage();

    expect(noticeProps(page)?.projects).toEqual([]);
    expect(logger.error).toHaveBeenCalledWith(
      'Erro ao buscar avaliações pendentes',
      'DashboardPage',
      { error: 'Banco fora' }
    );
  });

  it('passa ao cartão o resumo de feedback da própria pessoa', async () => {
    authorize('USER');
    (getUserProjects as jest.Mock).mockResolvedValue(noProjects);
    const summary = { receivedCount: 6, receivedProjects: 2 };
    (getFeedbackSummary as jest.Mock).mockResolvedValue(summary);

    const page = await DashboardPage();

    expect(getFeedbackSummary).toHaveBeenCalledWith('user-1');
    expect(summaryProps(page)?.summary).toEqual(summary);
  });

  it('abre o dashboard sem o cartão quando a busca do resumo falha', async () => {
    authorize('USER');
    (getUserProjects as jest.Mock).mockResolvedValue(noProjects);
    (getFeedbackSummary as jest.Mock).mockRejectedValue(
      new Error('Banco fora')
    );

    const page = await DashboardPage();

    expect(summaryProps(page)?.summary).toBeNull();
    expect(logger.error).toHaveBeenCalledWith(
      'Erro ao buscar o resumo de feedback',
      'DashboardPage',
      { error: 'Banco fora' }
    );
  });

  it('mostra o link para o painel administrativo só para ADMIN', async () => {
    (getUserProjects as jest.Mock).mockResolvedValue(noProjects);

    authorize('ADMIN');
    expect(findAdminLink(await DashboardPage())).toBe(true);

    authorize('USER');
    expect(findAdminLink(await DashboardPage())).toBe(false);
  });
});
