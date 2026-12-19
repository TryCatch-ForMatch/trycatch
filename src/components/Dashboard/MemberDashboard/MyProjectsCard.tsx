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

interface UserProject {
  project: ProjectSummaryType;
  isOwner: boolean;
}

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

/** Papel da pessoa: as stacks que assumiu ou, sem stack, que criou o projeto. */
function roleOf({ project, isOwner }: UserProject) {
  const stacks = project.myStacks ?? [];
  if (stacks.length > 0) return stacks.join(', ');
  return isOwner ? 'Criou o projeto' : null;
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

function InProgressItem(item: UserProject) {
  const { project } = item;
  const role = roleOf(item);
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

function CompletedItem(item: UserProject) {
  const { project } = item;
  const role = roleOf(item);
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
            <ExternalLink href={project.siteUrl}>Ver no ar</ExternalLink>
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

/**
 * Card "Meus projetos" do dashboard do membro (#1160, seção 4.2 de
 * `dashboard-membro.md`): abas Em andamento (inclui os projetos que ainda
 * buscam equipe), Concluídos e Vagas abertas, com os dados de
 * `getUserProjects` (#1151) e `getOpenVacancies` (#1152).
 */
export function MyProjectsCard({ projects, vacancies }: MyProjectsCardProps) {
  const all: UserProject[] = [
    ...projects.createdProjects.map((project) => ({ project, isOwner: true })),
    ...projects.joinedProjects.map((project) => ({ project, isOwner: false })),
  ];
  const inProgress = all.filter(
    ({ project }) => project.status !== 'CONCLUIDO'
  );
  const completed = all.filter(({ project }) => project.status === 'CONCLUIDO');

  return (
    <section
      aria-labelledby="meus-projetos"
      className="overflow-hidden rounded-xl border bg-card text-card-foreground"
    >
      <Tabs defaultValue="andamento" className="gap-0">
        <div className="flex flex-col gap-3 border-b px-5 pt-5 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <h2
            id="meus-projetos"
            className="text-base font-semibold text-foreground"
          >
            Meus projetos
          </h2>
          <TabsList className="h-auto flex-wrap self-start sm:self-auto">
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

        <TabsContent value="andamento" className="p-5">
          {inProgress.length > 0 ? (
            <ul className="space-y-3">
              {inProgress.map((item) => (
                <InProgressItem key={item.project.id} {...item} />
              ))}
            </ul>
          ) : (
            <EmptyState>
              Você não tem projetos em andamento. Que tal conhecer os projetos
              abertos ou cadastrar o seu?
            </EmptyState>
          )}
        </TabsContent>

        <TabsContent value="concluidos" className="p-5">
          {completed.length > 0 ? (
            <ul className="space-y-3">
              {completed.map((item) => (
                <CompletedItem key={item.project.id} {...item} />
              ))}
            </ul>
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
