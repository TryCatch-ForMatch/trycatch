import { Award, ExternalLink } from 'lucide-react';
import type { PortfolioPublicResponse } from '@/types/portfolio.types';
import { Section } from '@/components/ui/section';
import { formatCertificateDate } from '@/lib/format-month-year';

interface PortfolioCertificatesSectionProps {
  data: PortfolioPublicResponse;
}

/**
 * Certificados do portfólio público, com o visual novo (#1196): ícone,
 * título, emissor e mês de conclusão ("Alura · Concluído em Fev/2026"),
 * descrição quando houver e "Ver credencial" só com link. A ordem é a do
 * servidor: do mais recente para o mais antigo (#1001).
 */
export function PortfolioCertificatesSection({
  data,
}: PortfolioCertificatesSectionProps) {
  if (!data.certificates || data.certificates.length === 0) return null;

  return (
    <Section
      icon={<Award aria-hidden className="h-4 w-4" />}
      title="Certificados e formação complementar"
    >
      <ul className="grid gap-4 sm:grid-cols-2">
        {data.certificates.map((cert) => (
          <li
            key={cert.id}
            className="flex min-w-0 gap-3 rounded-lg border border-border bg-card p-4 [overflow-wrap:anywhere]"
          >
            <span
              aria-hidden
              className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary"
            >
              <Award className="size-4" />
            </span>

            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <h3 className="text-sm leading-snug font-medium text-foreground">
                {cert.title}
              </h3>
              <p className="text-xs text-muted-foreground">
                {cert.issuer}
                {cert.date && (
                  <> · Concluído em {formatCertificateDate(cert.date)}</>
                )}
              </p>
              {cert.description && (
                <p className="text-xs text-muted-foreground">
                  {cert.description}
                </p>
              )}
              {cert.url && (
                <a
                  href={cert.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto inline-flex w-fit items-center gap-1 pt-1 text-xs font-medium text-primary underline-offset-4 hover:underline"
                >
                  Ver credencial
                  <span className="sr-only">
                    {' '}
                    do certificado {cert.title} (abre em nova aba)
                  </span>
                  <ExternalLink aria-hidden className="size-3" />
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
