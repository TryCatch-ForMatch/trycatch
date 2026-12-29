import { Briefcase } from 'lucide-react';
import type { PortfolioPublicResponse } from '@/types/portfolio.types';
import { Section } from '@/components/ui/section';
import { PortfolioProjectsFilter } from './PortfolioProjectsFilter';

interface PortfolioTeamProjectsSectionProps {
  readonly data: PortfolioPublicResponse;
}

/**
 * Projetos em equipe do portfólio público (#1193): os concluídos e os em
 * andamento numa seção só (regra 9), na ordem do servidor. Sem projeto, a
 * seção não aparece.
 */
export function PortfolioTeamProjectsSection({
  data,
}: PortfolioTeamProjectsSectionProps) {
  const projects = (data.projects ?? []).filter(
    (project) =>
      project.status === 'CONCLUIDO' || project.status === 'EM_ANDAMENTO'
  );

  if (projects.length === 0) return null;

  return (
    <Section
      icon={<Briefcase aria-hidden className="h-4 w-4" />}
      title="Projetos em equipe"
    >
      <PortfolioProjectsFilter projects={projects} />
    </Section>
  );
}
