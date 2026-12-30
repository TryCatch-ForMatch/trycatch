'use client';

import type { PortfolioProject } from '@/types/portfolio.types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PortfolioProjectCard } from './PortfolioProjectCard';

interface PortfolioProjectsFilterProps {
  readonly projects: PortfolioProject[];
}

function ProjectGrid({ projects }: Readonly<{ projects: PortfolioProject[] }>) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {projects.map((project) => (
        <PortfolioProjectCard key={project.projectId} project={project} />
      ))}
    </div>
  );
}

/**
 * Filtro dos projetos em equipe (#1193): uma aba para os concluídos e outra
 * para os em andamento, com a contagem em cada uma. Abre nos concluídos. Com
 * um status só, uma aba sozinha não filtraria nada, então só a lista aparece.
 */
export function PortfolioProjectsFilter({
  projects,
}: PortfolioProjectsFilterProps) {
  const completed = projects.filter((p) => p.status === 'CONCLUIDO');
  const inProgress = projects.filter((p) => p.status === 'EM_ANDAMENTO');

  if (completed.length === 0 || inProgress.length === 0) {
    return <ProjectGrid projects={projects} />;
  }

  return (
    <Tabs defaultValue="concluidos" className="gap-4">
      <TabsList
        aria-label="Filtrar projetos"
        className="h-auto max-w-full flex-wrap justify-start"
      >
        <TabsTrigger value="concluidos">
          Concluídos ({completed.length})
        </TabsTrigger>
        <TabsTrigger value="andamento">
          Em andamento ({inProgress.length})
        </TabsTrigger>
      </TabsList>
      <TabsContent value="concluidos">
        <ProjectGrid projects={completed} />
      </TabsContent>
      <TabsContent value="andamento">
        <ProjectGrid projects={inProgress} />
      </TabsContent>
    </Tabs>
  );
}
