import type { PortfolioPublicResponse } from '@/types/portfolio.types';
import { PortfolioHeaderSection } from './sections/PortfolioHeaderSection';
import { PortfolioSkillsSection } from './sections/PortfolioSkillsSection';
import { PortfolioProjectsSection } from './sections/PortfolioProjectsSection';
import { PortfolioProjectSectionInProgress } from './sections/PortfolioProjectSectionInProgress';
import { PortfolioCertificatesSection } from './sections/PortfolioCertificatesSection';
import { PortfolioFeedbackSection } from './sections/PortfolioFeedbackSection';

interface PublicPortfolioPageProps {
  readonly data: PortfolioPublicResponse;
}

/**
 * Portfólio público (épico #1184). Ordem do design: cabeçalho,
 * competências, projetos, depoimentos e certificados. Enquanto as seções
 * novas não chegam, as atuais ocupam o lugar delas: tecnologias no lugar de
 * competências (#1192) e o feedback no lugar de depoimentos (#1195).
 */
export function PublicPortfolioPage({ data }: PublicPortfolioPageProps) {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-6 sm:px-6 sm:py-10">
        <PortfolioHeaderSection data={data} />
        <PortfolioSkillsSection data={data} />
        <PortfolioProjectSectionInProgress data={data} />
        <PortfolioProjectsSection data={data} />
        <PortfolioFeedbackSection data={data} />
        <PortfolioCertificatesSection data={data} />
      </div>
    </main>
  );
}
