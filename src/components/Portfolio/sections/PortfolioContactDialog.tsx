'use client';

import { useState, type ReactNode } from 'react';
import {
  ArrowUpRight,
  Copy,
  Github,
  Linkedin,
  Mail,
  Share2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

interface PortfolioContactDialogProps {
  readonly name: string;
  readonly username: string;
  /** Cada canal só vem quando a pessoa ligou o toggle dele. */
  readonly email?: string;
  readonly github?: string;
  readonly linkedin?: string;
}

const OPTION_CLASS =
  'flex w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors hover:border-primary/40 hover:bg-muted/50 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none';

function OptionText({
  icon,
  title,
  description,
}: {
  readonly icon: ReactNode;
  readonly title: string;
  readonly description: string;
}) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      {icon}
      <span className="min-w-0">
        <span className="block text-xs font-semibold text-foreground">
          {title}
        </span>
        <span className="block truncate text-[11px] text-muted-foreground">
          {description}
        </span>
      </span>
    </span>
  );
}

function ExternalOption({
  href,
  icon,
  title,
  description,
}: {
  readonly href: string;
  readonly icon: ReactNode;
  readonly title: string;
  readonly description: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={OPTION_CLASS}
    >
      <OptionText icon={icon} title={title} description={description} />
      <ArrowUpRight
        aria-hidden
        className="size-4 shrink-0 text-muted-foreground"
      />
      <span className="sr-only"> (abre em nova aba)</span>
    </a>
  );
}

/**
 * Botão "Entre em contato" e o diálogo com os canais que a pessoa escolheu
 * mostrar (#1190). Sem nenhum canal, o botão não aparece. O `Dialog` do
 * shadcn prende o foco e fecha com Esc. "Copiar link do portfólio" não é
 * canal de contato: sozinho, não faz o botão aparecer.
 */
export function PortfolioContactDialog({
  name,
  username,
  email,
  github,
  linkedin,
}: PortfolioContactDialogProps) {
  const [open, setOpen] = useState(false);

  if (!email && !github && !linkedin) return null;

  async function copyLink() {
    const url = `${window.location.origin}/portfolio/${username}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Link do portfólio copiado.');
      setOpen(false);
    } catch {
      toast.error(
        'Não foi possível copiar o link. Copie da barra de endereço.'
      );
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="h-auto rounded-lg bg-primary/85 px-4 py-2 text-xs font-semibold hover:bg-primary">
          <Mail aria-hidden className="size-3.5" />
          Entre em contato
        </Button>
      </DialogTrigger>
      <DialogContent showCloseButton={false} className="gap-0 p-0 sm:max-w-md">
        <DialogHeader className="flex-row items-start justify-between gap-3 border-b px-5 py-4 text-left">
          <div className="space-y-0.5">
            <DialogTitle className="text-base font-bold">
              Falar com {name}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Canais que {name} escolheu mostrar no portfólio
            </DialogDescription>
          </div>
          <DialogClose asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Fechar"
              className="size-8 shrink-0"
            >
              <X aria-hidden />
            </Button>
          </DialogClose>
        </DialogHeader>

        <ul className="space-y-3 p-5">
          {linkedin && (
            <li>
              <ExternalOption
                href={linkedin}
                icon={<Linkedin aria-hidden className="size-5 shrink-0" />}
                title="LinkedIn"
                description="Enviar mensagem direta"
              />
            </li>
          )}
          {github && (
            <li>
              <ExternalOption
                href={github}
                icon={<Github aria-hidden className="size-5 shrink-0" />}
                title="GitHub"
                description="Ver código e contribuições"
              />
            </li>
          )}
          {email && (
            <li>
              <a href={`mailto:${email}`} className={OPTION_CLASS}>
                <OptionText
                  icon={<Mail aria-hidden className="size-5 shrink-0" />}
                  title="E-mail"
                  description={email}
                />
              </a>
            </li>
          )}
          <li>
            <button type="button" onClick={copyLink} className={OPTION_CLASS}>
              <OptionText
                icon={
                  <Share2
                    aria-hidden
                    className="size-5 shrink-0 text-primary"
                  />
                }
                title="Copiar link do portfólio"
                description="Para enviar a quem vai avaliar"
              />
              <Copy
                aria-hidden
                className="size-4 shrink-0 text-muted-foreground"
              />
            </button>
          </li>
        </ul>
      </DialogContent>
    </Dialog>
  );
}
