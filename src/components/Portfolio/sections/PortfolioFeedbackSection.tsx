import { MessageSquareQuote } from 'lucide-react';
import type {
  PortfolioCorroboration,
  PortfolioPublicResponse,
} from '@/types/portfolio.types';
import { Section } from '@/components/ui/section';
import { FEEDBACK_ATTRIBUTE_LABELS } from '@/constants/feedback';

interface PortfolioFeedbackSectionProps {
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
 * Feedback no portfólio público (seções 5.3, 6.3 e 7 do documento de feedback;
 * seção 7 de `portfolio.md`):
 *
 * - **Comportamentos** confirmados por colegas, com pessoas e projetos
 *   (duplo denominador). A ordem vem do servidor;
 * - **Textos** que a própria pessoa escolheu publicar, com o projeto.
 *
 * Nunca mostra quem avaliou. Sem nota, estrela, barra, teto ou "x de y" (seção
 * 5.4). Sem nenhum comportamento confirmado, a seção inteira não aparece, nem
 * os textos, e sem aviso: ausência de evidência não é sinal negativo (seção
 * 7.5 de `portfolio.md`). Quem explica o porquê à dona é o card Reconhecimentos.
 */
export function PortfolioFeedbackSection({
  data,
}: PortfolioFeedbackSectionProps) {
  const corroborations = data.corroborations ?? [];
  const texts = (data.feedback ?? []).filter((fb) => fb.comment);

  if (corroborations.length === 0) return null;

  // O primeiro nome deixa a frase pessoal sem precisar escolher pronome.
  const firstName = data.name.trim().split(/\s+/)[0] || data.username;

  return (
    <Section
      icon={<MessageSquareQuote aria-hidden className="h-4 w-4" />}
      title="Feedback recebido"
    >
      <p className="text-sm text-muted-foreground">
        Avaliações de quem trabalhou com {firstName} nos projetos.
      </p>

      <div className="space-y-3">
        <h3 className="text-sm font-medium text-foreground">
          O que as equipes reconhecem
        </h3>
        <ul className="grid gap-3 sm:grid-cols-2">
          {corroborations.map((corroboration) => (
            <CorroborationItem
              key={corroboration.attribute}
              corroboration={corroboration}
            />
          ))}
        </ul>
      </div>

      {texts.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-foreground">
            O que as equipes escreveram
          </h3>
          <ul className="space-y-3">
            {texts.map((fb) => (
              <li key={fb.id}>
                <figure className="space-y-2 rounded-lg border border-border bg-card p-4">
                  <blockquote className="text-sm leading-relaxed whitespace-pre-line text-foreground">
                    “{fb.comment}”
                  </blockquote>
                  <figcaption className="text-xs text-muted-foreground">
                    <span className="sr-only">Projeto: </span>
                    {fb.projectName}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Section>
  );
}
