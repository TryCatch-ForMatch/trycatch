import type { PortfolioProject } from '@/types/portfolio.types';
import { Badge } from '@/components/ui/badge';
import { formatMonthYear } from '@/lib/format-month-year';
import { PortfolioProjectLinks } from './PortfolioProjectLinks';

function ProjectDate({ project }: Readonly<{ project: PortfolioProject }>) {
  if (project.status === 'CONCLUIDO' && project.completedAt) {
    return (
      <time
        dateTime={project.completedAt}
        className="text-xs text-muted-foreground"
      >
        <span className="sr-only">Concluído em </span>
        {formatMonthYear(project.completedAt)}
      </time>
    );
  }
  if (project.status === 'EM_ANDAMENTO' && project.startedAt) {
    return (
      <time
        dateTime={project.startedAt}
        className="text-xs text-muted-foreground"
      >
        Desde {formatMonthYear(project.startedAt)}
      </time>
    );
  }
  return null;
}

/**
 * Cartão de projeto do portfólio público (#1193): status em texto, data,
 * nome, descrição, as stacks da pessoa ("Atuação"), as tecnologias que ela
 * marcou e o texto da contribuição (#1194), o tamanho da equipe e os links.
 * O prazo nunca aparece (regra 23). Nome ou tecnologia longa sem espaço
 * quebra dentro do cartão, sem alargar a página no celular.
 */
export function PortfolioProjectCard({
  project,
}: Readonly<{ project: PortfolioProject }>) {
  const completed = project.status === 'CONCLUIDO';
  const usedSkills = completed ? (project.contribution?.skills ?? []) : [];

  return (
    <article className="flex min-w-0 flex-col gap-3 rounded-lg border border-border bg-card p-4 [overflow-wrap:anywhere]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge variant={completed ? 'secondary' : 'outline'}>
          {completed ? 'Concluído' : 'Em andamento'}
        </Badge>
        <ProjectDate project={project} />
      </div>

      <div className="space-y-1">
        <h3 className="text-sm font-medium text-foreground">
          {project.projectName}
        </h3>
        <p className="line-clamp-3 text-xs text-muted-foreground">
          {project.description}
        </p>
      </div>

      {project.stacks.length > 0 && (
        <p className="text-xs text-foreground">
          <span className="font-medium">Atuação:</span>{' '}
          {project.stacks.map((stack) => stack.stackName).join(', ')}
        </p>
      )}

      {/* Só as tecnologias que a pessoa marcou na contribuição, e só no
          projeto concluído (#1194): participar de um projeto que usa uma
          tecnologia não quer dizer ter trabalhado com ela (regra 21). */}
      {usedSkills.length > 0 && (
        <div className="space-y-1.5">
          <p aria-hidden className="text-xs font-medium text-foreground">
            Tecnologias que usou
          </p>
          <ul
            aria-label={`Tecnologias que usou no projeto ${project.projectName}`}
            className="flex flex-wrap gap-1.5"
          >
            {usedSkills.map((skill) => (
              <li
                key={skill.id}
                className="max-w-full min-w-0 rounded-md border border-border px-2 py-0.5 text-xs text-muted-foreground"
              >
                {skill.name}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Só com texto (#1194). */}
      {project.contribution?.text && (
        <div className="space-y-1 rounded-md bg-muted/50 p-3">
          <h4 className="text-xs font-medium text-foreground">
            Contribuição no projeto
          </h4>
          <p className="text-xs whitespace-pre-line text-muted-foreground">
            {project.contribution.text}
          </p>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Equipe: {project.teamSize}{' '}
        {project.teamSize === 1 ? 'pessoa' : 'pessoas'}
      </p>

      <div className="mt-auto">
        <PortfolioProjectLinks project={project} />
      </div>
    </article>
  );
}
