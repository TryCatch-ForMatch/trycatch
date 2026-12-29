import type { PortfolioFilters } from '@/types/portfolio-filters';

/**
 * Chaves de cache do TanStack Query, organizadas por domínio.
 *
 * Toda query e toda invalidação usam as chaves daqui, nunca uma escrita à mão
 * no componente: chaves diferentes para o mesmo dado fazem o cache não ser
 * compartilhado e a invalidação falhar sem aviso.
 *
 * Chaves de detalhe e de filtro começam com a chave do domínio (`all`). Assim,
 * `invalidateQueries({ queryKey: queryKeys.projects.all })` invalida também o
 * resumo, a contagem e os detalhes.
 *
 * Regras completas em `docs/03 - tecnico/arquitetura/dados-no-cliente.md`.
 */
export const queryKeys = {
  skills: ['skills'] as const,

  techStacks: ['tech-stacks'] as const,

  projects: {
    all: ['team-projects'] as const,
    list: () => [...queryKeys.projects.all, 'list'] as const,
    summary: () => [...queryKeys.projects.all, 'summary'] as const,
    count: () => [...queryKeys.projects.all, 'count'] as const,
    detail: (id: string) => [...queryKeys.projects.all, 'detail', id] as const,
  },

  invites: ['invites'] as const,
  /** Chave da mutação de envio do convite, para saber quais estão enviando. */
  inviteSend: ['invites', 'send'] as const,

  adminUsers: {
    all: ['admin-users'] as const,
    detail: (id: string) =>
      [...queryKeys.adminUsers.all, 'detail', id] as const,
  },

  uiAssets: ['ui-assets'] as const,

  /** Dados da página "Meu portfólio" de quem está logado. */
  portfolioSettings: ['portfolio-me', 'settings'] as const,
  portfolioCertificates: ['portfolio-me', 'certificates'] as const,

  /** Avaliações da equipe de quem está logado (feedback v2). */
  feedback: {
    all: ['feedback'] as const,
    pending: () => [...queryKeys.feedback.all, 'pending'] as const,
    received: () => [...queryKeys.feedback.all, 'received'] as const,
    /** Chave da mutação de envio, para saber se há um envio em andamento. */
    send: () => [...queryKeys.feedback.all, 'send'] as const,
  },

  /** Dados de quem está logado, vindos de `GET /api/user/me`. */
  currentUser: ['current-user'] as const,

  /** Vitrine pública de portfólios. Os filtros entram na chave. */
  portfolios: {
    all: ['portfolios'] as const,
    list: (filters: PortfolioFilters) =>
      [...queryKeys.portfolios.all, filters] as const,
  },
};
