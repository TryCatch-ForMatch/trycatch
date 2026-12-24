// Toda a lógica de negócio da feature de portfólio fica aqui.
// O route handler só chama o service e retorna a resposta — sem lógica misturada.

import { prisma } from '@/lib/prisma';
import { compareFeedback } from '@/lib/feedback-received.service';
import { getCorroborations } from '@/lib/feedback-corroborations.service';
import { ProjectStatus, Prisma } from '@prisma/client';
import type {
  PortfolioPublicResponse,
  PortfolioProject,
  PortfolioSummaryItem,
  PortfolioListFilters,
  PortfolioSummaryFilters,
  PaginatedResponse,
} from '@/types/portfolio.types';

const DEFAULT_TAKE = 20;
const MAX_TAKE = 50;

// ---------------------------------------------------------------------------
// Helpers internos
// ---------------------------------------------------------------------------

function normalizeTake(takeParam: number): number {
  return Math.min(
    Number.isFinite(takeParam) && takeParam > 0 ? takeParam : DEFAULT_TAKE,
    MAX_TAKE
  );
}

/**
 * A data de conclusão do certificado é gravada como texto `MM/aaaa` (o
 * formulário grava assim). Vira um número de meses para ordenar do mais
 * recente para o mais antigo. Um formato diferente, ou um mês fora de 1 a 12
 * (as APIs aceitam qualquer texto), vai para o fim.
 */
function certificateMonth(date: string): number {
  const match = /^(\d{1,2})\/(\d{4})$/.exec(date.trim());
  if (!match) return -1;
  const month = Number(match[1]);
  if (month < 1 || month > 12) return -1;
  return Number(match[2]) * 12 + month;
}

/** Monta o bloco `where` base — sempre aplicado nos dois endpoints */
function baseWhere(): Prisma.UserWhereInput {
  return { isActive: true, portfolioPublic: true };
}

/** Status de projeto que aparecem no portfólio público (regra 9). */
const PUBLIC_PROJECT_STATUSES = [
  ProjectStatus.EM_ANDAMENTO,
  ProjectStatus.CONCLUIDO,
];

/** Nomes sem repetição, em ordem alfabética (pt-BR). */
function uniqueSortedNames(names: string[]): string[] {
  return Array.from(new Set(names)).sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

type SkillRow = { id: string; name: string; iconUrl: string | null };

type ContributionForCount = {
  projectId: string;
  skills: Array<{ skill: SkillRow }>;
  project: { status: ProjectStatus; skills: Array<{ skillId: string }> };
};

/**
 * Tecnologias "Na prática" (#1187): cada skill com em quantos projetos
 * concluídos a pessoa a marcou na contribuição (#1189). Só conta a marcação
 * cuja skill ainda está no projeto. Skill só marcada, sem estar cadastrada,
 * também entra: o projeto é a evidência. Skill cadastrada sem marcação vem
 * com `0`. Mais projetos primeiro, depois o nome (pt-BR).
 *
 * Usa as contribuições que `getPublicPortfolio` já carrega: nenhuma consulta
 * a mais, qualquer que seja o número de skills.
 */
export function skillsWithProjects(
  userSkills: Array<{ skill: SkillRow }>,
  contributions: ContributionForCount[]
): Array<SkillRow & { projects: number }> {
  const bySkill = new Map<string, SkillRow & { projects: number }>();
  for (const { skill } of userSkills) {
    bySkill.set(skill.id, { ...skill, projects: 0 });
  }

  for (const contribution of contributions) {
    if (contribution.project.status !== ProjectStatus.CONCLUIDO) continue;
    const projectSkillIds = new Set(
      contribution.project.skills.map((ps) => ps.skillId)
    );
    for (const { skill } of contribution.skills) {
      if (!projectSkillIds.has(skill.id)) continue;
      const entry = bySkill.get(skill.id) ?? { ...skill, projects: 0 };
      entry.projects += 1;
      bySkill.set(skill.id, entry);
    }
  }

  return Array.from(bySkill.values()).sort(
    (a, b) => b.projects - a.projects || a.name.localeCompare(b.name, 'pt-BR')
  );
}

// ---------------------------------------------------------------------------
// Busca o portfólio público por username
// Lança erros específicos para que o handler possa retornar os status corretos
// ---------------------------------------------------------------------------
export async function getPublicPortfolio(
  username: string
): Promise<PortfolioPublicResponse> {
  const user = await prisma.user.findUnique({
    where: { userName: username },
    select: {
      id: true,
      userName: true,
      name: true,
      bio: true,
      headline: true,
      openToWork: true,
      workModes: true,
      location: true,
      avatar: true,
      isActive: true,
      portfolioPublic: true,
      showEmail: true,
      showGithub: true,
      showLinkedin: true,
      showCertificates: true,
      showProjects: true,
      showFeedback: true,
      email: true,
      github: true,
      linkedin: true,
      skills: {
        select: {
          skill: { select: { id: true, name: true, iconUrl: true } },
        },
      },
      stacksTaken: {
        // Só projetos que saíram do papel: o projeto em BUSCANDO ainda está
        // formando a equipe e não vai para o portfólio público, nem no JSON.
        where: { project: { status: { in: PUBLIC_PROJECT_STATUSES } } },
        select: {
          stackId: true,
          stack: { select: { name: true } },
          project: {
            select: {
              id: true,
              name: true,
              description: true,
              completedAt: true,
              startedAt: true,
              status: true,
              github: true,
              siteUrl: true,
              // Dados do cartão do projeto (#1188): quem está na equipe, para
              // contar pessoas distintas, e as tecnologias do projeto.
              stacksTaken: { select: { userId: true } },
              skills: { select: { skill: { select: { name: true } } } },
            },
          },
        },
      },
      certificates: {
        // Desempate da ordem por data de conclusão: o mais recente cadastrado.
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          title: true,
          issuer: true,
          date: true,
          url: true,
          description: true,
        },
      },
      // Contribuição da pessoa em cada projeto concluído (#1189).
      contributions: {
        select: {
          projectId: true,
          text: true,
          skills: {
            select: {
              skill: { select: { id: true, name: true, iconUrl: true } },
            },
          },
          // Skills que o projeto tem hoje: marcação de skill que saiu do
          // projeto fica guardada, mas não aparece nem conta.
          project: {
            select: { status: true, skills: { select: { skillId: true } } },
          },
        },
      },
      // Só o texto que pode ser público (governanca-dados-lgpd.md, 6.6 a 6.8):
      // publicado por quem recebeu e não ocultado pela administração. A
      // autoria fica registrada no banco, mas nunca sai daqui.
      feedbacksReceived: {
        where: {
          publishedByReceiver: true,
          hiddenByAdmin: false,
        },
        select: {
          id: true,
          comment: true,
          project: { select: { name: true } },
        },
      },
    },
  });

  if (!user || !user.isActive || !user.portfolioPublic) {
    throw new PortfolioNotFoundError();
  }

  // Agrupamento de stacks por projeto (regra §6, item 15)
  const projectMap = new Map<string, PortfolioProject>();
  for (const st of user.stacksTaken) {
    const existing = projectMap.get(st.project.id);
    if (existing) {
      existing.stacks.push({ stackId: st.stackId, stackName: st.stack.name });
    } else {
      projectMap.set(st.project.id, {
        projectId: st.project.id,
        projectName: st.project.name,
        description: st.project.description,
        // Só a data de conclusão sai: o prazo é dado interno da equipe
        // (#1148). Sem `completedAt` (projetos antigos), sem data.
        ...(st.project.status === ProjectStatus.CONCLUIDO &&
        st.project.completedAt
          ? { completedAt: st.project.completedAt.toISOString() }
          : {}),
        // Quando a produção começou (#1188). Sem a data (projetos antigos),
        // sem "Desde".
        ...(st.project.startedAt
          ? { startedAt: st.project.startedAt.toISOString() }
          : {}),
        status: st.project.status,
        // Links que a dona do projeto cadastrou (#1146).
        github: st.project.github,
        siteUrl: st.project.siteUrl,
        stacks: [{ stackId: st.stackId, stackName: st.stack.name }],
        teamSize: new Set(st.project.stacksTaken.map((t) => t.userId)).size,
        skills: uniqueSortedNames(st.project.skills.map((ps) => ps.skill.name)),
      });
    }
  }

  // Contribuição no cartão do projeto (#1189): só o que foi preenchido.
  for (const contribution of user.contributions) {
    const project = projectMap.get(contribution.projectId);
    if (!project) continue;

    const projectSkillIds = new Set(
      contribution.project.skills.map((ps) => ps.skillId)
    );
    const skills = contribution.skills
      .map(({ skill }) => ({ id: skill.id, name: skill.name }))
      .filter((skill) => projectSkillIds.has(skill.id))
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
    if (!contribution.text && skills.length === 0) continue;

    project.contribution = {
      ...(contribution.text ? { text: contribution.text } : {}),
      ...(skills.length > 0 ? { skills } : {}),
    };
  }

  const response: PortfolioPublicResponse = {
    username: user.userName!,
    name: user.name,
    bio: user.bio,
    avatar: user.avatar,
    skills: skillsWithProjects(user.skills, user.contributions),
  };

  if (user.headline) response.headline = user.headline;
  // Oportunidades (#1186): só o que foi preenchido.
  if (user.openToWork) response.openToWork = true;
  if (user.workModes.length > 0) response.workModes = user.workModes;
  if (user.location) response.location = user.location;
  if (user.showEmail && user.email) response.email = user.email;
  if (user.showGithub && user.github) response.github = user.github;
  if (user.showLinkedin && user.linkedin) response.linkedin = user.linkedin;
  if (user.showProjects) response.projects = Array.from(projectMap.values());
  if (user.showCertificates) {
    response.certificates = [...user.certificates].sort(
      (a, b) => certificateMonth(b.date) - certificateMonth(a.date)
    );
  }
  if (user.showFeedback) {
    // A camada pública é a das corroborações por eixo; o texto é complemento,
    // nunca evidência quantificada. Ver seção 14 do documento de produto.
    // Sem nenhum comportamento liberado, nada de feedback vai a
    // público, nem os textos: um texto solto não sustenta a seção sozinho.
    const corroborations = await getCorroborations(user.id);
    if (corroborations.length > 0) {
      response.corroborations = corroborations;
      // A ordem não segue a data de envio, que ajudaria a adivinhar quem
      // escreveu (seção 7): é a mesma da aba Recebidos.
      response.feedback = user.feedbacksReceived
        .filter((fb) => fb.comment)
        .sort(compareFeedback)
        .map((fb) => ({
          id: fb.id,
          comment: fb.comment,
          projectName: fb.project.name,
          givenBy: null,
        }));
    }
  }

  return response;
}

// ---------------------------------------------------------------------------
// Listagem /portfolios — cursor pagination + filtros
//
// Filtros disponíveis:
//   name        → busca parcial case-insensitive no nome do usuário
//   username    → busca parcial case-insensitive no userName
//   role        → filtra por UserRole (USER | MENTOR | ADMIN)
//   skillIds    → usuários com pelo menos uma das skills (some/OR)
//   stackIds    → usuários com pelo menos uma das stacks em projetos concluídos (some/OR)
//   projectName → busca parcial no nome de projetos concluídos do usuário
//
// ⚠️ Importante: o cursor deve ser resetado para undefined sempre que
// qualquer filtro mudar no frontend — caso contrário o Prisma pode pular
// registros silenciosamente.
// ---------------------------------------------------------------------------
export async function listPublicPortfolios(
  filters: PortfolioListFilters = {},
  cursor?: string,
  takeParam: number = DEFAULT_TAKE
): Promise<PaginatedResponse<PortfolioSummaryItem>> {
  const take = normalizeTake(takeParam);

  const where: Prisma.UserWhereInput = {
    ...baseWhere(),

    // Busca parcial no name — case-insensitive
    ...(filters.name && {
      name: { contains: filters.name, mode: 'insensitive' },
    }),

    // Busca parcial no userName — case-insensitive
    ...(filters.username && {
      userName: { contains: filters.username, mode: 'insensitive' },
    }),

    // Enum exato — validado pelo handler via Zod antes de chegar aqui
    ...(filters.role && { role: filters.role }),

    // Busca parcial no nome da skill — case-insensitive
    ...(filters.skillName && {
      skills: {
        some: {
          skill: { name: { contains: filters.skillName, mode: 'insensitive' } },
        },
      },
    }),

    // Pelo menos uma stack (OR) em projetos CONCLUÍDOS — via StackTaken
    ...(filters.stackIds?.length && {
      stacksTaken: {
        some: {
          stackId: { in: filters.stackIds },
          project: { status: ProjectStatus.CONCLUIDO },
        },
      },
    }),

    // Busca parcial no nome de projetos concluídos — case-insensitive
    ...(filters.projectName && {
      stacksTaken: {
        some: {
          project: {
            name: { contains: filters.projectName, mode: 'insensitive' },
            status: ProjectStatus.CONCLUIDO,
          },
        },
      },
    }),
  };

  const users = await prisma.user.findMany({
    take: take + 1,
    skip: cursor ? 1 : 0,
    cursor: cursor ? { userName: cursor } : undefined,
    where,
    orderBy: { userName: 'asc' },
    select: {
      userName: true,
      name: true,
      bio: true,
      avatar: true,
      role: true,
      skills: {
        select: {
          skill: { select: { id: true, name: true, iconUrl: true } },
        },
      },
    },
  });

  const hasNextPage = users.length > take;
  const page = hasNextPage ? users.slice(0, take) : users;
  const nextCursor = hasNextPage ? (page.at(-1)?.userName ?? null) : null;

  return {
    items: page.map((u) => ({
      username: u.userName!,
      name: u.name,
      bio: u.bio,
      avatar: u.avatar,
      role: u.role,
      skills: u.skills.map((us) => us.skill),
    })),
    nextCursor,
    hasNextPage,
  };
}

// ---------------------------------------------------------------------------
// Summary /portfolio/summary — cursor pagination + filtros
//
// Filtros disponíveis:
//   role      → filtra por UserRole (vitrine de mentores, por ex.)
//   skillIds  → usuários com pelo menos uma das skills (some/OR)
// ---------------------------------------------------------------------------
export async function listPortfolioSummary(
  filters: PortfolioSummaryFilters = {},
  cursor?: string,
  takeParam: number = DEFAULT_TAKE
): Promise<PaginatedResponse<PortfolioSummaryItem>> {
  const take = normalizeTake(takeParam);

  const where: Prisma.UserWhereInput = {
    ...baseWhere(),

    ...(filters.role && { role: filters.role }),

    ...(filters.skillIds?.length && {
      skills: {
        some: { skillId: { in: filters.skillIds } },
      },
    }),
  };

  const users = await prisma.user.findMany({
    take: take + 1,
    skip: cursor ? 1 : 0,
    cursor: cursor ? { userName: cursor } : undefined,
    where,
    orderBy: { userName: 'asc' },
    select: {
      userName: true,
      name: true,
      bio: true,
      avatar: true,
      role: true,
      github: true,
      linkedin: true,
      showGithub: true,
      showLinkedin: true,
      showFeedback: true,
      skills: {
        select: {
          skill: { select: { id: true, name: true, iconUrl: true } },
        },
      },
    },
  });

  const hasNextPage = users.length > take;
  const page = hasNextPage ? users.slice(0, take) : users;
  const nextCursor = hasNextPage ? (page.at(-1)?.userName ?? null) : null;

  return {
    items: page.map((u) => {
      // A média pública de ratings foi revogada na v2 do documento de produto:
      // duas médias lado a lado são um ranking, independentemente do rótulo.
      // Ver seções 3 (princípio 2) e 14.
      return {
        username: u.userName!,
        name: u.name,
        bio: u.bio,
        avatar: u.avatar,
        role: u.role,
        github: u.showGithub ? u.github : null,
        linkedin: u.showLinkedin ? u.linkedin : null,
        skills: u.skills.map((us) => us.skill),
      };
    }),
    nextCursor,
    hasNextPage,
  };
}

// ---------------------------------------------------------------------------
// Erro semântico — permite que o handler diferencie 404 de 500
// ---------------------------------------------------------------------------
export class PortfolioNotFoundError extends Error {
  constructor() {
    super('Portfolio not found');
    this.name = 'PortfolioNotFoundError';
  }
}
