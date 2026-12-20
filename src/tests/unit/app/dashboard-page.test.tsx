/**
 * @jest-environment node
 */

import type { ReactElement } from 'react';
import DashboardPage from '@/app/(private)/dashboard/page';
import {
  DashboardIndicators,
  MemberDashboardGrid,
  MyProjectsCard,
  PortfolioCard,
} from '@/components/Dashboard/MemberDashboard';
import { FeedbackSummaryCard } from '@/components/Dashboard/Feedback/FeedbackSummaryCard';
import { PendingFeedbackNotice } from '@/components/Dashboard/Feedback/PendingFeedbackNotice';
import { checkAuth } from '@/lib/check-auth';
import { getDashboardSummary, getUserProjects } from '@/lib/dashboard.service';
import { getPendingFeedback } from '@/lib/feedback-pending.service';
import { getFeedbackSummary } from '@/lib/feedback-summary.service';
import { logger } from '@/lib/logger';
import { getOpenVacancies } from '@/lib/open-vacancies.service';
import { getPortfolioOverview } from '@/lib/portfolio-checklist.service';
import { redirect } from 'next/navigation';

jest.mock('@/lib/check-auth', () => ({
  checkAuth: jest.fn(),
}));

jest.mock('@/lib/dashboard.service', () => ({
  getUserProjects: jest.fn(),
  getDashboardSummary: jest.fn(),
}));

jest.mock('@/lib/feedback-pending.service', () => ({
  getPendingFeedback: jest.fn(),
}));

jest.mock('@/lib/feedback-summary.service', () => ({
  getFeedbackSummary: jest.fn(),
}));

jest.mock('@/lib/open-vacancies.service', () => ({
  getOpenVacancies: jest.fn(),
}));

jest.mock('@/lib/portfolio-checklist.service', () => ({
  getPortfolioOverview: jest.fn(),
}));

jest.mock('@/lib/logger', () => ({
  logger: { error: jest.fn(), warn: jest.fn(), info: jest.fn() },
}));

jest.mock('next/navigation', () => ({
  redirect: jest.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT ${url}`);
  }),
  useRouter: jest.fn(),
}));

const authorize = (role: string) =>
  (checkAuth as jest.Mock).mockResolvedValue({
    authorized: true,
    session: { user: { id: 'user-1', name: 'Ada Lovelace', role } },
  });

const noProjects = { createdProjects: [], joinedProjects: [] };

type Element = { type?: unknown; props?: Record<string, unknown> };

// Procura, em toda a árvore devolvida pela página, os elementos de um tipo.
// Olha todas as props, não só `children`: a grade recebe os cards em `main` e
// `aside`.
function findAll(node: unknown, type: unknown): Element[] {
  if (Array.isArray(node)) return node.flatMap((child) => findAll(child, type));
  if (!node || typeof node !== 'object') return [];
  const element = node as Element;
  const matches = Array.isArray(type)
    ? type.includes(element.type)
    : element.type === type;
  const own = matches ? [element] : [];
  const nested = Object.values(element.props ?? {}).flatMap((value) =>
    findAll(value, type)
  );
  return [...own, ...nested];
}

// Props do aviso de pendências dentro do que a página devolve.
function noticeProps(page: ReactElement) {
  return findAll(page, PendingFeedbackNotice)[0]?.props as
    { projects: unknown[] } | undefined;
}

// Props do cartão "Feedbacks" dentro do que a página devolve.
function summaryProps(page: ReactElement) {
  return findAll(page, FeedbackSummaryCard)[0]?.props as
    { summary: unknown } | undefined;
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
    (getDashboardSummary as jest.Mock).mockResolvedValue(null);
    (getOpenVacancies as jest.Mock).mockResolvedValue({ items: [], total: 0 });
    (getPortfolioOverview as jest.Mock).mockRejectedValue(
      new Error('Sem portfólio no teste')
    );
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

    expect(summaryProps(page)).toBeUndefined();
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

  it('tem um único h1, com a saudação, e o subtítulo do dashboard', async () => {
    authorize('USER');
    (getUserProjects as jest.Mock).mockResolvedValue(noProjects);

    const page = await DashboardPage();
    const headings = findAll(page, 'h1');

    expect(headings).toHaveLength(1);
    expect(headings[0].props?.children).toEqual('Olá, Ada');
    expect(findAll(page, 'p').map((p) => p.props?.children)).toContainEqual(
      expect.stringContaining('Acompanhe seus projetos em equipe')
    );
  });

  it('põe os projetos na coluna principal e o cartão de feedback na lateral', async () => {
    authorize('USER');
    (getUserProjects as jest.Mock).mockResolvedValue(noProjects);
    (getFeedbackSummary as jest.Mock).mockResolvedValue({ receivedCount: 1 });

    const [grid] = findAll(await DashboardPage(), MemberDashboardGrid);

    expect(findAll(grid.props?.main, MyProjectsCard)).toHaveLength(1);
    expect(findAll(grid.props?.aside, FeedbackSummaryCard)).toHaveLength(1);
  });

  it('não manda nada para a coluna lateral sem portfólio nem resumo de feedback', async () => {
    authorize('USER');
    (getUserProjects as jest.Mock).mockResolvedValue(noProjects);

    const [grid] = findAll(await DashboardPage(), MemberDashboardGrid);

    expect(grid.props?.aside).toBeNull();
  });

  it('passa aos indicadores os números da própria pessoa (#1159)', async () => {
    authorize('USER');
    (getUserProjects as jest.Mock).mockResolvedValue(noProjects);
    const summary = {
      projectsInProgress: 2,
      projectsCompleted: 3,
      behaviors: { count: 5, projects: 2 },
      portfolioPublic: true,
    };
    (getDashboardSummary as jest.Mock).mockResolvedValue(summary);

    const page = await DashboardPage();

    expect(getDashboardSummary).toHaveBeenCalledWith('user-1');
    expect(findAll(page, DashboardIndicators)[0]?.props?.summary).toEqual(
      summary
    );
  });

  it('abre o dashboard sem os indicadores quando a busca falha', async () => {
    authorize('USER');
    (getUserProjects as jest.Mock).mockResolvedValue(noProjects);
    (getDashboardSummary as jest.Mock).mockRejectedValue(
      new Error('Banco fora')
    );

    const page = await DashboardPage();

    expect(findAll(page, DashboardIndicators)).toHaveLength(0);
    expect(logger.error).toHaveBeenCalledWith(
      'Erro ao buscar os indicadores',
      'DashboardPage',
      { error: 'Banco fora' }
    );
  });

  it('passa ao card de projetos as vagas abertas da própria pessoa (#1160)', async () => {
    authorize('USER');
    (getUserProjects as jest.Mock).mockResolvedValue(noProjects);
    const vacancies = { items: [], total: 4 };
    (getOpenVacancies as jest.Mock).mockResolvedValue(vacancies);

    const page = await DashboardPage();

    expect(getOpenVacancies).toHaveBeenCalledWith('user-1');
    expect(findAll(page, MyProjectsCard)[0]?.props).toEqual({
      projects: noProjects,
      vacancies,
    });
  });

  it('abre o card de projetos sem as vagas quando a busca falha', async () => {
    authorize('USER');
    (getUserProjects as jest.Mock).mockResolvedValue(noProjects);
    (getOpenVacancies as jest.Mock).mockRejectedValue(new Error('Banco fora'));

    const page = await DashboardPage();

    expect(findAll(page, MyProjectsCard)[0]?.props?.vacancies).toBeNull();
    expect(logger.error).toHaveBeenCalledWith(
      'Erro ao buscar as vagas abertas',
      'DashboardPage',
      { error: 'Banco fora' }
    );
  });

  describe('card Meu portfólio (#1162)', () => {
    const overview = {
      username: 'ada',
      portfolioPublic: true,
      checklist: [],
    };

    it('vai para a lateral, antes do cartão de feedback', async () => {
      authorize('USER');
      (getUserProjects as jest.Mock).mockResolvedValue(noProjects);
      (getPortfolioOverview as jest.Mock).mockResolvedValue(overview);
      (getFeedbackSummary as jest.Mock).mockResolvedValue({ receivedCount: 1 });

      const [grid] = findAll(await DashboardPage(), MemberDashboardGrid);
      // Uma busca só, na ordem em que os cards aparecem na lateral.
      const cards = findAll(grid.props?.aside, [
        PortfolioCard,
        FeedbackSummaryCard,
      ]);

      expect(getPortfolioOverview).toHaveBeenCalledWith('user-1');
      expect(cards.map((card) => card.type)).toEqual([
        PortfolioCard,
        FeedbackSummaryCard,
      ]);
      expect(cards[0].props?.overview).toEqual(overview);
    });

    it('sozinho, também ocupa a lateral', async () => {
      authorize('USER');
      (getUserProjects as jest.Mock).mockResolvedValue(noProjects);
      (getPortfolioOverview as jest.Mock).mockResolvedValue(overview);

      const [grid] = findAll(await DashboardPage(), MemberDashboardGrid);

      expect(findAll(grid.props?.aside, PortfolioCard)).toHaveLength(1);
    });

    it('abre o dashboard sem o card quando a busca falha', async () => {
      authorize('USER');
      (getUserProjects as jest.Mock).mockResolvedValue(noProjects);
      (getPortfolioOverview as jest.Mock).mockRejectedValue(
        new Error('Banco fora')
      );

      const page = await DashboardPage();

      expect(findAll(page, PortfolioCard)).toHaveLength(0);
      expect(logger.error).toHaveBeenCalledWith(
        'Erro ao buscar o portfólio',
        'DashboardPage',
        { error: 'Banco fora' }
      );
    });
  });
});
