// src/types/portfolio.types.ts

import { ProjectStatus, UserRole, type WorkMode } from '@prisma/client';
import type { FeedbackAttribute } from '@/lib/validations/feedback.schema';

// ---------------------------------------------------------------------------
// Filtros
// ---------------------------------------------------------------------------

export interface PortfolioListFilters {
  name?: string; // busca parcial no name
  username?: string; // busca parcial no userName
  role?: UserRole; // USER | MENTOR | ADMIN
  skillName?: string; // busca parcial no nome da skill (some/OR)
  stackIds?: string[]; // pelo menos uma em projetos concluídos (some/OR)
  projectName?: string; // busca parcial no nome de projeto concluído
}

export interface PortfolioSummaryFilters {
  role?: UserRole; // USER | MENTOR | ADMIN
  skillIds?: string[]; // pelo menos uma (some/OR)
}

// ---------------------------------------------------------------------------
// Paginação
// ---------------------------------------------------------------------------

export interface PaginatedResponse<T> {
  items: T[];
  nextCursor: string | null; // null = última página — frontend para de buscar
  hasNextPage: boolean;
}

// ---------------------------------------------------------------------------
// Shapes de resposta
// ---------------------------------------------------------------------------

export interface PortfolioStackItem {
  stackId: string;
  stackName: string;
}

export interface PortfolioProject {
  projectId: string;
  projectName: string;
  description: string;
  status?: ProjectStatus;
  /**
   * Quando o projeto foi concluído (#1148). Só em projeto `CONCLUIDO` com a
   * data registrada; o prazo (`deadline`) nunca sai no portfólio público.
   */
  completedAt?: string;
  /**
   * Quando a produção começou (#1188): "Desde <mês/ano>" no cartão. Ausente
   * nos projetos que começaram antes de a data ser registrada.
   */
  startedAt?: string;
  /** Pessoas distintas com stack assumida no projeto (#1188). */
  teamSize: number;
  /** Tecnologias do projeto, sem repetição e em ordem alfabética (#1188). */
  skills: string[];
  /** Repositório do projeto. */
  github?: string | null;
  /** Link do projeto publicado (deploy). */
  siteUrl?: string | null;
  stacks: PortfolioStackItem[];
  /**
   * Contribuição escrita pela pessoa (#1189). Ausente quando ela não
   * escreveu nem marcou nada; cada campo, ausente quando vazio.
   */
  contribution?: {
    text?: string;
    /** Skills do projeto em que ela trabalhou, em ordem alfabética. */
    skills?: Array<{ id: string; name: string }>;
  };
}

export interface PortfolioCertificate {
  id: string;
  title: string;
  issuer: string;
  date: string;
  url: string | null;
  description: string | null;
}

/**
 * Um comportamento atestado por colegas de projeto (seção 5.3 do documento de
 * feedback). Só contagens: nunca quem atestou.
 */
export interface PortfolioCorroboration {
  attribute: FeedbackAttribute;
  /** Pessoas distintas que marcaram o comportamento. Sempre 3 ou mais. */
  people: number;
  /** Projetos distintos em que ele foi marcado. */
  projects: number;
}

export interface PortfolioFeedback {
  id: string;
  comment: string | null;
  projectName: string;
  /** Sempre null na camada pública: o anonimato deixou de ser escolha do
   *  avaliador e passou a ser regra fixa. Ver seção 7 do documento de produto. */
  givenBy: string | null;
}

export interface PortfolioSummaryItem {
  username: string;
  name: string;
  bio: string | null;
  avatar: string | null;
  role: UserRole;
  // Campos do summary (opcionais — só presentes no /summary)
  github?: string | null;
  linkedin?: string | null;
  skills: Array<{ id: string; name: string; iconUrl: string | null }>;
}

export interface PortfolioPublicResponse {
  username: string;
  name: string;
  bio: string | null;
  avatar: string | null;
  /**
   * Tecnologias "Na prática" (#1187): as skills cadastradas e as marcadas nas
   * contribuições, cada uma com em quantos projetos concluídos a pessoa a
   * marcou (`0` quando nenhum). Mais projetos primeiro, depois o nome.
   */
  skills: Array<{
    id: string;
    name: string;
    iconUrl: string | null;
    projects: number;
  }>;
  /** Título profissional (#1185). Ausente quando não preenchido. */
  headline?: string;
  /**
   * Oportunidades profissionais (#1186). Cada campo fica ausente quando não
   * foi preenchido; `openToWork` só vem quando ligado.
   */
  openToWork?: true;
  workModes?: WorkMode[];
  location?: string;
  // Campos condicionais — ausentes (não null) quando toggle = false
  email?: string;
  github?: string;
  linkedin?: string;
  projects?: PortfolioProject[];
  certificates?: PortfolioCertificate[];
  feedback?: PortfolioFeedback[];
  /** Vem junto com `feedback`, quando `showFeedback` está ligado. */
  corroborations?: PortfolioCorroboration[];
}

export interface UserPortfolioCardData {
  id: string;
  avatarUrl: string | null;
  displayName: string;
  role: UserRole;
  bio: string | null;
  skills: Array<{
    id: string;
    name: string;
    iconUrl: string | null;
  }>;
  githubUrl: string | null;
  linkedinUrl: string | null;
}

/**
 * Projeto em Meu portfólio, com a contribuição da pessoa (#1189, #1194).
 * Vem de `GET /api/portfolio/me`, em `contributions`.
 */
export interface MyProjectContribution {
  projectId: string;
  projectName: string;
  /**
   * Em andamento, o espaço ainda não abre: vem sem skills para marcar e sem
   * nada preenchido.
   */
  status: 'CONCLUIDO' | 'EM_ANDAMENTO';
  /** Skills do projeto, que a pessoa pode marcar. Vazio em andamento. */
  availableSkills: Array<{ id: string; name: string }>;
  text: string | null;
  skillIds: string[];
  /** `null` enquanto a pessoa não escreveu nem marcou nada. */
  updatedAt: string | null;
}
