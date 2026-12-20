import { ArrowUpRight, Github } from 'lucide-react';
import type { PortfolioProject } from '@/types/portfolio.types';

interface PortfolioProjectLinksProps {
  readonly project: Pick<
    PortfolioProject,
    'projectName' | 'github' | 'siteUrl'
  >;
}

const LINK_CLASS =
  'inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

/**
 * Links do cartão de projeto no portfólio público (#1147): o projeto
 * publicado e o repositório, só quando a dona do projeto cadastrou (regra 17
 * de `portfolio.md`). O leitor de tela ouve o texto do link, o nome do projeto
 * e que abre em nova aba.
 */
export function PortfolioProjectLinks({ project }: PortfolioProjectLinksProps) {
  if (!project.siteUrl && !project.github) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {project.siteUrl && (
        <a
          href={project.siteUrl}
          aria-label={`Link do projeto: ${project.projectName}, abre em nova aba`}
          target="_blank"
          rel="noopener noreferrer"
          className={LINK_CLASS}
        >
          <ArrowUpRight aria-hidden className="size-3.5" />
          Link do projeto
        </a>
      )}
      {project.github && (
        <a
          href={project.github}
          aria-label={`Repositório: ${project.projectName}, abre em nova aba`}
          target="_blank"
          rel="noopener noreferrer"
          className={LINK_CLASS}
        >
          <Github aria-hidden className="size-3.5" />
          Repositório
        </a>
      )}
    </div>
  );
}
