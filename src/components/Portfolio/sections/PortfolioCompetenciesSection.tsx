import { Sparkles } from 'lucide-react';
import type {
  PortfolioCorroboration,
  PortfolioPublicResponse,
} from '@/types/portfolio.types';
import { Section } from '@/components/ui/section';
import { Badge } from '@/components/ui/badge';
import { SkillChip } from '@/components/ui/skill-chip';
import { FEEDBACK_ATTRIBUTE_LABELS } from '@/constants/feedback';

interface PortfolioCompetenciesSectionProps {
  readonly data: PortfolioPublicResponse;
}

function plural(count: number, singular: string, pluralForm: string) {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

function CorroborationItem({
  corroboration: { attribute, people, projects },
}: Readonly<{ corroboration: PortfolioCorroboration }>) {
  const { emoji, label, description } = FEEDBACK_ATTRIBUTE_LABELS[attribute];
  const peopleLabel = plural(people, 'pessoa', 'pessoas');
  const projectsLabel = plural(projects, 'projeto', 'projetos');

  return (
    <li className="flex gap-3 rounded-lg border border-border bg-card p-4">
      <span aria-hidden className="text-xl leading-none">
        {emoji}
      </span>
      <div className="min-w-0 space-y-1">
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
        <p className="text-xs font-medium text-primary">
          <span aria-hidden>
            {peopleLabel} · {projectsLabel}
          </span>
          <span className="sr-only">
            Confirmado por {peopleLabel} em {projectsLabel}.
          </span>
        </p>
      </div>
    </li>
  );
}

/**
 * Competências do portfólio público (#1192), em duas colunas:
 *
 * - **O que as equipes reconhecem:** os comportamentos confirmados por
 *   colegas, com pessoas e projetos (duplo denominador), na ordem do
 *   servidor. Sem nota, selo de volume ou cor por quantidade (seção 7.3 de
 *   `portfolio.md`). Só vem com `showFeedback` ligado;
 * - **Na prática:** as tecnologias com o número de projetos concluídos em que
 *   a pessoa as marcou na contribuição (regra 22). Com `0`, só o nome.
 *
 * Coluna sem dado não aparece, e sem nenhuma das duas a seção some: ausência
 * de evidência não é sinal negativo (seção 7.5).
 */
export function PortfolioCompetenciesSection({
  data,
}: PortfolioCompetenciesSectionProps) {
  const corroborations = data.corroborations ?? [];
  const skills = data.skills ?? [];
  const hasCorroborations = corroborations.length > 0;
  const hasSkills = skills.length > 0;

  if (!hasCorroborations && !hasSkills) return null;

  // O primeiro nome deixa a frase pessoal sem precisar escolher pronome.
  const firstName = data.name.trim().split(/\s+/)[0] || data.username;
  const twoColumns = hasCorroborations && hasSkills;

  return (
    <Section
      icon={<Sparkles aria-hidden className="h-4 w-4" />}
      title="Competências"
    >
      <div
        className={
          twoColumns ? 'grid gap-8 lg:grid-cols-[3fr_2fr]' : 'grid gap-8'
        }
      >
        {hasCorroborations && (
          <div className="min-w-0 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-medium text-foreground">
                O que as equipes reconhecem
              </h3>
              <Badge variant="outline" className="font-normal">
                Avaliação por pares
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Comportamentos confirmados por quem trabalhou com {firstName} nos
              projetos. Sem nota e sem identificar quem avaliou.
            </p>
            <ul
              aria-label="Comportamentos reconhecidos"
              className="grid gap-3 sm:grid-cols-2"
            >
              {corroborations.map((corroboration) => (
                <CorroborationItem
                  key={corroboration.attribute}
                  corroboration={corroboration}
                />
              ))}
            </ul>
          </div>
        )}

        {hasSkills && (
          <div className="min-w-0 space-y-3">
            <h3 className="text-sm font-medium text-foreground">Na prática</h3>
            <ul aria-label="Tecnologias" className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <li key={skill.id} className="flex items-center gap-1.5">
                  <SkillChip name={skill.name} iconUrl={skill.iconUrl} />
                  {skill.projects > 0 && (
                    <span className="text-xs text-muted-foreground">
                      · {plural(skill.projects, 'projeto', 'projetos')}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Section>
  );
}
