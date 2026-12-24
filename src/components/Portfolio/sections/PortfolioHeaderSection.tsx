import type { ReactNode } from 'react';
import { ArrowUpRight, Github, Linkedin } from 'lucide-react';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import type { PortfolioPublicResponse } from '@/types/portfolio.types';
import { PortfolioContactDialog } from './PortfolioContactDialog';

interface PortfolioHeaderSectionProps {
  readonly data: PortfolioPublicResponse;
}

function ProfileLink({
  href,
  icon,
  children,
}: {
  readonly href: string;
  readonly icon: ReactNode;
  readonly children: string;
}) {
  return (
    <Button
      asChild
      variant="outline"
      className="h-auto rounded-lg px-3.5 py-2 text-xs font-medium"
    >
      <a href={href} target="_blank" rel="noopener noreferrer">
        {icon}
        {children}
        <ArrowUpRight aria-hidden className="size-3.5 text-muted-foreground" />
        <span className="sr-only"> (abre em nova aba)</span>
      </a>
    </Button>
  );
}

/**
 * Cabeçalho do portfólio público (#1190, design do épico #1184): foto ao
 * lado do nome, `@username`, título profissional, bio e os botões GitHub,
 * LinkedIn e "Entre em contato". O nome é o único `H1` da página. GitHub,
 * LinkedIn e e-mail só chegam aqui com o toggle ligado (`getPublicPortfolio`);
 * o que não vem não é renderizado.
 */
export function PortfolioHeaderSection({ data }: PortfolioHeaderSectionProps) {
  const { name, username, headline, bio, avatar, email, github, linkedin } =
    data;

  return (
    <section
      aria-labelledby="portfolio-nome"
      className="rounded-2xl border bg-card p-5 text-card-foreground sm:p-8"
    >
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-5">
          <Avatar name={name} src={avatar} size="lg" className="md:size-24" />

          <div className="min-w-0 space-y-1.5">
            <h1
              id="portfolio-nome"
              className="text-2xl font-bold tracking-tight break-words text-foreground sm:text-3xl"
            >
              {name}
            </h1>
            <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className="text-xs font-medium text-muted-foreground">
                @{username}
              </span>
              {headline && (
                <>
                  <span
                    aria-hidden
                    className="hidden text-muted-foreground/50 md:inline"
                  >
                    ·
                  </span>
                  <span className="text-sm font-medium break-words text-primary">
                    {headline}
                  </span>
                </>
              )}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {github && (
            <ProfileLink
              href={github}
              icon={<Github aria-hidden className="size-4" />}
            >
              GitHub
            </ProfileLink>
          )}
          {linkedin && (
            <ProfileLink
              href={linkedin}
              icon={<Linkedin aria-hidden className="size-4" />}
            >
              LinkedIn
            </ProfileLink>
          )}
          <PortfolioContactDialog
            name={name}
            username={username}
            email={email}
            github={github}
            linkedin={linkedin}
          />
        </div>
      </div>

      {bio && (
        <p className="mt-5 max-w-3xl text-sm leading-relaxed break-words whitespace-pre-line text-muted-foreground">
          {bio}
        </p>
      )}
    </section>
  );
}
