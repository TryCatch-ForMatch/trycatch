import { MessageSquareQuote } from 'lucide-react';
import type { PortfolioPublicResponse } from '@/types/portfolio.types';
import { Section } from '@/components/ui/section';

interface PortfolioFeedbackSectionProps {
  readonly data: PortfolioPublicResponse;
}

/**
 * Textos de feedback no portfólio público (seções 6.3 e 7 do documento de
 * feedback; seção 7.4 de `portfolio.md`): os que a própria pessoa escolheu
 * publicar, cada um com o projeto e nunca com quem escreveu. Os
 * comportamentos ficam em Competências (#1192).
 *
 * Os comportamentos sustentam os textos: sem nenhum comportamento
 * confirmado, os textos não aparecem, e sem aviso: ausência de evidência não
 * é sinal negativo (seção 7.5 de `portfolio.md`).
 */
export function PortfolioFeedbackSection({
  data,
}: PortfolioFeedbackSectionProps) {
  const corroborations = data.corroborations ?? [];
  const texts = (data.feedback ?? []).filter((fb) => fb.comment);

  if (corroborations.length === 0 || texts.length === 0) return null;

  // O primeiro nome deixa a frase pessoal sem precisar escolher pronome.
  const firstName = data.name.trim().split(/\s+/)[0] || data.username;

  return (
    <Section
      icon={<MessageSquareQuote aria-hidden className="h-4 w-4" />}
      title="O que as equipes escreveram"
    >
      <p className="text-sm text-muted-foreground">
        Escritos por quem trabalhou com {firstName} nos projetos.
      </p>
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
    </Section>
  );
}
