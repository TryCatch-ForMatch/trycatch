'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  CalendarDays,
  FolderSearch,
  Plus,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { UserProjects } from '@/lib/dashboard.service';
import type { OpenVacancies } from '@/lib/open-vacancies.service';
import type { ProjectSummaryType } from '@/types/interface/team-project';
import { formatCompletedAt, formatDeadline } from './format-date';
import { OpenVacancyItem } from './OpenVacancyItem';
import { StackBadge } from './StackBadge';

interface MyProjectsCardProps {
  readonly projects: UserProjects;
  /** `null` quando a busca das vagas falhou: a aba não aparece. */
  readonly vacancies: OpenVacancies | null;
}

interface ItemProps {
  readonly project: ProjectSummaryType;
}

/** Quantos projetos cada aba mostra antes do "Ver todos os projetos". */
export const PROJECTS_PER_TAB = 3;

function plural(count: number, singular: string, pluralForm: string) {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

// Botões compactos do design: o `sm` do shadcn é maior que o do card.
const BUTTON_CLASS = 'h-auto rounded-lg px-3 py-1.5 text-xs font-medium';

function ExternalLink({
  href,
  children,
}: {
  readonly href: string;
  readonly children: ReactNode;
}) {
  return (
    <Button
      asChild
      variant="outline"
      size="sm"
      className={`${BUTTON_CLASS} bg-muted/50`}
    >
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
        <ArrowUpRight aria-hidden />
        <span className="sr-only"> (abre em nova aba)</span>
      </a>
    </Button>
  );
}

function ProjectLink({ id }: { readonly id: string }) {
  return (
    <Button asChild variant="outline" size="sm" className={BUTTON_CLASS}>
      <Link href={`/dashboard/team-projects/${id}`}>Ver projeto</Link>
    </Button>
  );
}

/** Papel da pessoa: as stacks que assumiu no projeto. */
function roleOf(project: ProjectSummaryType) {
  const stacks = project.myStacks ?? [];
  return stacks.length > 0 ? stacks.join(', ') : null;
}

const isCompleted = (project: ProjectSummaryType) =>
  project.status === 'CONCLUIDO';

function Description({ text }: { readonly text: string | null | undefined }) {
  if (!text) return null;
  return (
    <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
      {text}
    </p>
  );
}

function Meta({
  icon,
  label,
  value,
}: {
  readonly icon: ReactNode;
  readonly label: string;
  readonly value: string;
}) {
  return (
    <span className="inline-flex items-center gap-1.5">
      {icon}
      {label}: <strong className="font-medium text-foreground">{value}</strong>
    </span>
  );
}

function InProgressItem({ project }: ItemProps) {
  const role = roleOf(project);
  const filled = project.stacksFilled ?? 0;
  const total = project.stacksTotal ?? 0;
  const missing = total - filled;

  return (
    <li className="rounded-xl border bg-card p-4 transition-colors hover:border-foreground/20">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base leading-snug font-semibold text-foreground">
              {project.name}
            </h3>
            {role && <StackBadge>{role}</StackBadge>}
            {missing > 0 && (
              <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                {plural(missing, 'vaga aberta', 'vagas abertas')}
              </span>
            )}
          </div>
          <Description text={project.description} />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <Meta
              icon={<Users aria-hidden className="size-3.5" />}
              label="Equipe"
              value={`${filled}/${plural(total, 'vaga', 'vagas')}`}
            />
            {project.deadline && (
              <Meta
                icon={<CalendarDays aria-hidden className="size-3.5" />}
                label="Prazo"
                value={formatDeadline(project.deadline)}
              />
            )}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <ProjectLink id={project.id} />
          {project.github && (
            <ExternalLink href={project.github}>GitHub</ExternalLink>
          )}
        </div>
      </div>
      {project.skills && project.skills.length > 0 && (
        <div className="mt-3.5 border-t pt-3">
          <ul aria-label="Tecnologias" className="flex flex-wrap gap-1.5">
            {project.skills.map((skill) => (
              <li
                key={skill.id}
                className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
              >
                {skill.name}
              </li>
            ))}
          </ul>
        </div>
      )}
    </li>
  );
}

function CompletedItem({ project }: ItemProps) {
  const role = roleOf(project);
  const hasExternalLinks = Boolean(project.siteUrl || project.github);

  return (
    <li className="rounded-xl border bg-card p-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base leading-snug font-semibold text-foreground">
              {project.name}
            </h3>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
              Concluído
            </span>
          </div>
          <Description text={project.description} />
          {(role || project.completedAt) && (
            <p className="text-xs text-muted-foreground">
              {role && (
                <>
                  Papel:{' '}
                  <strong className="font-medium text-foreground">
                    {role}
                  </strong>
                </>
              )}
              {role && project.completedAt && ' · '}
              {project.completedAt && (
                <>
                  Entregue em{' '}
                  <strong className="font-medium text-foreground">
                    {formatCompletedAt(project.completedAt)}
                  </strong>
                </>
              )}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {project.siteUrl && (
            <ExternalLink href={project.siteUrl}>Link do projeto</ExternalLink>
          )}
          {project.github && (
            <ExternalLink href={project.github}>Repositório</ExternalLink>
          )}
          {/* Sem link externo, a página do projeto é o caminho. */}
          {!hasExternalLinks && <ProjectLink id={project.id} />}
        </div>
      </div>
    </li>
  );
}

function EmptyState({ children }: { readonly children: ReactNode }) {
  return (
    <div className="space-y-4 rounded-xl border border-dashed p-6">
      <p className="text-sm text-foreground">{children}</p>
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline" size="sm">
          <Link href="/dashboard/team-projects">
            <FolderSearch aria-hidden />
            Ver projetos abertos
          </Link>
        </Button>
        <Button asChild size="sm">
          <Link href="/dashboard/team-projects/new">
            <Plus aria-hidden />
            Cadastrar projeto
          </Link>
        </Button>
      </div>
    </div>
  );
}

/** "Em andamento (2)", lido como "Em andamento, 2 projetos". */
function TabLabel({
  label,
  count,
  unit,
}: {
  readonly label: string;
  readonly count: number;
  readonly unit: [string, string];
}) {
  return (
    <>
      <span aria-hidden>
        {label} ({count})
      </span>
      <span className="sr-only">
        {label}, {plural(count, ...unit)}
      </span>
    </>
  );
}

const TRIGGER_CLASS =
  'px-3 py-1.5 text-xs text-muted-foreground data-[state=active]:border-border data-[state=active]:text-foreground data-[state=active]:shadow-none';

function ProjectItem({ project }: ItemProps) {
  return isCompleted(project) ? (
    <CompletedItem project={project} />
  ) : (
    <InProgressItem project={project} />
  );
}

/**
 * Até `PROJECTS_PER_TAB` projetos. Com mais, "Ver todos os projetos" leva à
 * listagem, que ainda não filtra por aba (#1163).
 */
function ProjectList({
  projects,
}: {
  readonly projects: readonly ProjectSummaryType[];
}) {
  return (
    <div className="flex flex-1 flex-col gap-3">
      <ul className="space-y-3">
        {projects.slice(0, PROJECTS_PER_TAB).map((project) => (
          <ProjectItem key={project.id} project={project} />
        ))}
      </ul>
      {projects.length > PROJECTS_PER_TAB && (
        <Button asChild variant="link" className="mt-auto self-start px-0">
          <Link href="/dashboard/team-projects">Ver todos os projetos</Link>
        </Button>
      )}
    </div>
  );
}

/**
 * Card "Projetos" do dashboard do membro (#1160 e #1199, seção 4.2 de
 * `dashboard-membro.md`), com os dados de `getUserProjects` (#1151) e
 * `getOpenVacancies` (#1152). Cada projeto aparece numa aba só:
 * - Meus projetos: os que a pessoa criou, os ativos antes dos concluídos;
 * - Em andamento e Concluídos: os de outras pessoas em que ela entrou numa vaga;
 * - Vagas abertas: vagas em projetos de outras pessoas.
 */
export function MyProjectsCard({ projects, vacancies }: MyProjectsCardProps) {
  const owned = [
    ...projects.createdProjects.filter((project) => !isCompleted(project)),
    ...projects.createdProjects.filter(isCompleted),
  ];
  const inProgress = projects.joinedProjects.filter(
    (project) => !isCompleted(project)
  );
  const completed = projects.joinedProjects.filter(isCompleted);
  // Quem não criou projeto não começa numa aba vazia.
  const defaultTab = owned.length > 0 ? 'meus' : 'andamento';

  return (
    <section
      aria-labelledby="projetos"
      className="flex flex-col overflow-hidden rounded-xl border bg-card text-card-foreground"
    >
      <Tabs defaultValue={defaultTab} className="flex-1 gap-0">
        {/* As abas ficam sempre numa linha: ao lado do título quando cabem (xl),
            embaixo dele e centralizadas quando não, e com rolagem lateral no
            celular. */}
        <div className="flex flex-col gap-3 border-b px-5 pt-5 pb-4 xl:flex-row xl:items-center xl:justify-between">
          <h2 id="projetos" className="text-base font-semibold text-foreground">
            Projetos
          </h2>
          <TabsList className="h-auto max-w-full justify-start self-center overflow-x-auto xl:self-auto">
            <TabsTrigger value="meus" className={TRIGGER_CLASS}>
              <TabLabel
                label="Meus projetos"
                count={owned.length}
                unit={['projeto', 'projetos']}
              />
            </TabsTrigger>
            <TabsTrigger value="andamento" className={TRIGGER_CLASS}>
              <TabLabel
                label="Em andamento"
                count={inProgress.length}
                unit={['projeto', 'projetos']}
              />
            </TabsTrigger>
            <TabsTrigger value="concluidos" className={TRIGGER_CLASS}>
              <TabLabel
                label="Concluídos"
                count={completed.length}
                unit={['projeto', 'projetos']}
              />
            </TabsTrigger>
            {vacancies && (
              <TabsTrigger value="vagas" className={TRIGGER_CLASS}>
                <TabLabel
                  label="Vagas abertas"
                  count={vacancies.total}
                  unit={['vaga', 'vagas']}
                />
              </TabsTrigger>
            )}
          </TabsList>
        </div>

        <TabsContent
          value="meus"
          className="flex-col p-5 data-[state=active]:flex"
        >
          {owned.length > 0 ? (
            <ProjectList projects={owned} />
          ) : (
            <EmptyState>
              Os projetos que você cadastrar aparecem aqui. Que tal começar o
              seu?
            </EmptyState>
          )}
        </TabsContent>

        <TabsContent
          value="andamento"
          className="flex-col p-5 data-[state=active]:flex"
        >
          {inProgress.length > 0 ? (
            <ProjectList projects={inProgress} />
          ) : (
            <EmptyState>
              Nenhum projeto em andamento por aqui. Conheça os projetos abertos.
            </EmptyState>
          )}
        </TabsContent>

        <TabsContent
          value="concluidos"
          className="flex-col p-5 data-[state=active]:flex"
        >
          {completed.length > 0 ? (
            <ProjectList projects={completed} />
          ) : (
            <EmptyState>
              Os projetos que você entregar com a sua equipe aparecem aqui.
            </EmptyState>
          )}
        </TabsContent>

        {vacancies && (
          <TabsContent value="vagas" className="p-5">
            {vacancies.items.length > 0 ? (
              <div className="space-y-3">
                <ul className="space-y-3">
                  {vacancies.items.map((vacancy) => (
                    <OpenVacancyItem
                      key={vacancy.projectStackId}
                      vacancy={vacancy}
                    />
                  ))}
                </ul>
                {vacancies.total > vacancies.items.length && (
                  <Button asChild variant="link" className="px-0">
                    <Link href="/dashboard/team-projects">
                      Ver todos os projetos abertos
                    </Link>
                  </Button>
                )}
              </div>
            ) : (
              <EmptyState>
                Não há vagas abertas para você agora. Novos projetos aparecem na
                listagem, e você também pode cadastrar o seu.
              </EmptyState>
            )}
          </TabsContent>
        )}
      </Tabs>
    </section>
  );
}
