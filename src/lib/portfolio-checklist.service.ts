import { prisma } from '@/lib/prisma';

export type PortfolioChecklistKey =
  'BIO_AND_AVATAR' | 'GITHUB_AND_LINKEDIN' | 'SKILLS' | 'CERTIFICATE';

export interface PortfolioChecklistItem {
  key: PortfolioChecklistKey;
  done: boolean;
  /** Tela onde a pessoa completa o item. */
  href: string;
}

const PROFILE_HREF = '/dashboard/profile';
const PORTFOLIO_HREF = '/dashboard/portfolio';

const filled = (value: string | null) => Boolean(value?.trim());

/**
 * Lista do que já foi feito e do que falta no portfólio (#635), para o card
 * Meu Portfólio do dashboard. Nunca devolve percentual nem "x de y": o card
 * mostra a lista, sem barra de progresso (seções 4.3 e 9 de
 * `dashboard-membro.md`).
 *
 * Itens, nesta ordem:
 * 1. bio e foto de perfil — a foto se troca em Perfil; a bio, em Meu portfólio;
 * 2. links de GitHub e LinkedIn;
 * 3. skills cadastradas;
 * 4. ao menos um certificado.
 */
export async function getPortfolioChecklist(
  userId: string
): Promise<PortfolioChecklistItem[]> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      bio: true,
      avatar: true,
      github: true,
      linkedin: true,
      _count: { select: { skills: true, certificates: true } },
    },
  });

  if (!user) throw new Error('Usuário não encontrado');

  const hasAvatar = filled(user.avatar);

  return [
    {
      key: 'BIO_AND_AVATAR',
      done: filled(user.bio) && hasAvatar,
      // Sem foto, leva para Perfil, onde ela se troca; senão, para a bio.
      href: hasAvatar ? PORTFOLIO_HREF : PROFILE_HREF,
    },
    {
      key: 'GITHUB_AND_LINKEDIN',
      done: filled(user.github) && filled(user.linkedin),
      href: PORTFOLIO_HREF,
    },
    {
      key: 'SKILLS',
      done: user._count.skills > 0,
      href: PORTFOLIO_HREF,
    },
    {
      key: 'CERTIFICATE',
      done: user._count.certificates > 0,
      href: PORTFOLIO_HREF,
    },
  ];
}
