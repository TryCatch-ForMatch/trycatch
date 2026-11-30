import Link from 'next/link';
import { FolderSearch, Plus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CardProjectSummary } from '@/components/Dashboard/TeamProject';
import type { UserProjects as UserProjectsData } from '@/lib/dashboard.service';
import type {
  ProjectStatus,
  ProjectSummaryType,
} from '@/types/interface/team-project';

const STATUS_GROUPS: { status: ProjectStatus; title: string }[] = [
  { status: 'BUSCANDO', title: 'Abertos' },
  { status: 'EM_ANDAMENTO', title: 'Em produção' },
  { status: 'CONCLUIDO', title: 'Finalizados' },
];

interface UserProject {
  project: ProjectSummaryType;
  isOwner: boolean;
}

interface UserProjectsProps {
  readonly projects: UserProjectsData;
}

export function UserProjects({ projects }: UserProjectsProps) {
  const allProjects: UserProject[] = [
    ...projects.createdProjects.map((project) => ({ project, isOwner: true })),
    ...projects.joinedProjects.map((project) => ({ project, isOwner: false })),
  ];

  if (allProjects.length === 0) {
    return (
      <section className="space-y-4 rounded-md border p-6">
        <p className="text-foreground">
          Você ainda não participa de nenhum projeto. Que tal conhecer os
          projetos abertos ou cadastrar o seu?
        </p>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/dashboard/team-projects">
              <FolderSearch aria-hidden />
              Ver projetos abertos
            </Link>
          </Button>
          <Button asChild>
            <Link href="/dashboard/team-projects/new">
              <Plus aria-hidden />
              Cadastrar projeto
            </Link>
          </Button>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-8">
      <p className="text-muted-foreground">
        Aqui estão os projetos que você criou ou assumiu.
      </p>
      {STATUS_GROUPS.map(({ status, title }) => {
        const group = allProjects.filter(
          ({ project }) => project.status === status
        );

        if (group.length === 0) return null;

        const headingId = `projetos-${status.toLowerCase()}`;

        return (
          <section key={status} aria-labelledby={headingId}>
            <h2 id={headingId} className="mb-3 text-xl font-medium">
              {title}
            </h2>
            <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {group.map(({ project, isOwner }) => (
                <li key={project.id} className="space-y-2">
                  <Badge variant={isOwner ? 'default' : 'secondary'}>
                    {isOwner ? 'Criado por você' : 'Assumido por você'}
                  </Badge>
                  <CardProjectSummary
                    project={project}
                    href={`/dashboard/team-projects/${project.id}`}
                  />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
