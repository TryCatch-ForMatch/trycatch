import { Briefcase } from 'lucide-react';
import { ProjectStatus } from '@prisma/client';
import type { PortfolioPublicResponse } from '@/types/portfolio.types';
import { Section } from '@/components/ui/section';
import { PortfolioProjectLinks } from './PortfolioProjectLinks';

interface PortfolioProjectsSectionProps {
  readonly data: PortfolioPublicResponse;
}

export function PortfolioProjectSectionInProgress({
  data,
}: PortfolioProjectsSectionProps) {
  const inProgressProjects = data.projects?.filter(
    (project) => project.status === ProjectStatus.EM_ANDAMENTO
  );

  if (!inProgressProjects || inProgressProjects.length === 0) return null;

  return (
    <Section
      icon={<Briefcase className="h-4 w-4" />}
      title="Projetos em andamento"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {inProgressProjects.map((project) => (
          <div
            key={project.projectId}
            className="space-y-3 rounded-lg border border-border bg-card p-4"
          >
            <div>
              <h3 className="text-sm font-medium text-foreground">
                {project.projectName}
              </h3>
              <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                {project.description}
              </p>
            </div>

            {project.stacks.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {project.stacks.map((stack) => (
                  <span
                    key={stack.stackId}
                    className="rounded-md border border-primary/20 bg-primary/10 px-2 py-0.5 text-xs text-primary"
                  >
                    {stack.stackName}
                  </span>
                ))}
              </div>
            )}

            <PortfolioProjectLinks project={project} />

            <p className="text-[11px] text-muted-foreground">
              Prazo em{' '}
              {new Date(project.deadline).toLocaleDateString('pt-BR', {
                month: 'short',
                year: 'numeric',
              })}
            </p>
          </div>
        ))}
      </div>
    </Section>
  );
}
