export interface ProjectSummaryType {
  id: string;
  name: string;
  description?: string;
  deadline?: string;
  skills?: { id: string; name: string; iconUrl: string | null }[];
  stacksFilled?: number;
  stacksTotal?: number;
  status?: string;
  github?: string | null;
  /** Link do projeto publicado (#1146). */
  siteUrl?: string | null;
  /** Data de conclusão, em ISO; `null` se o projeto não foi concluído. */
  completedAt?: string | null;
  /** Stacks que a pessoa assumiu no projeto, sem repetir; vazio para quem só criou. */
  myStacks?: string[];
}

export type ProjectStatus = 'BUSCANDO' | 'EM_ANDAMENTO' | 'CONCLUIDO';

export interface ProjectDetailsType {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  deadline: string;
  totalValue: number;
  github?: string | null;
  /** Link do projeto publicado (#1146). */
  siteUrl?: string | null;
  owner: {
    id: string;
    name: string;
    avatar: string | null;
  };
  skills: {
    id: string;
    name: string;
    iconUrl: string | null;
  }[];
  stacks: {
    id: string;
    stackId: string;
    name: string;
    percentage: number;
    takenBy: {
      id: string;
      name: string;
      avatar: string | null;
      stackTakenId: string;
    } | null;
  }[];
}

export interface ProjectCountType {
  counts: {
    total?: number;
    buscando?: number;
    emAndamento?: number;
    concluido?: number;
  };
}
