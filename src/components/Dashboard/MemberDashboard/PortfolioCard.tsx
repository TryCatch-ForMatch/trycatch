'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowUpRight, CheckCircle2, Circle, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { portfolioKeys } from '@/hooks/api/portfolioKeys';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import { getApiErrorMessage } from '@/lib/axios/get-api-error-message';
import type {
  PortfolioChecklistKey,
  PortfolioOverview,
} from '@/lib/portfolio-checklist.service';
import { cn } from '@/lib/utils';

interface PortfolioCardProps {
  readonly overview: PortfolioOverview;
}

/** Texto do item feito e do que falta (este leva à tela onde se completa). */
const ITEM_LABELS: Record<
  PortfolioChecklistKey,
  { done: string; todo: string }
> = {
  BIO_AND_AVATAR: {
    done: 'Bio e foto de perfil',
    todo: 'Adicionar bio e foto de perfil',
  },
  GITHUB_AND_LINKEDIN: {
    done: 'Links de GitHub e LinkedIn',
    todo: 'Adicionar links de GitHub e LinkedIn',
  },
  SKILLS: {
    done: 'Tecnologias e skills cadastradas',
    todo: 'Cadastrar tecnologias e skills',
  },
  CERTIFICATE: {
    done: 'Certificado cadastrado',
    todo: 'Adicionar 1º certificado',
  },
};

const ACTION_CLASS =
  'inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

/**
 * Card "Meu portfólio" do dashboard do membro (#1162, seções 4.3 e 9 de
 * `dashboard-membro.md`): visibilidade com troca no próprio card, a lista do
 * que foi feito e do que falta (regra 7, sem percentual nem barra) e os
 * caminhos para o portfólio público e para a edição.
 */
export function PortfolioCard({ overview }: PortfolioCardProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isPublic, setIsPublic] = useState(overview.portfolioPublic);
  const [isSaving, setIsSaving] = useState(false);

  // O servidor manda: quando a página é atualizada (`router.refresh()`) com
  // outra visibilidade, por exemplo trocada em outra aba, o card passa a
  // mostrar a nova. Durante uma troca feita aqui, vale a resposta dela.
  const [serverPublic, setServerPublic] = useState(overview.portfolioPublic);
  if (overview.portfolioPublic !== serverPublic) {
    setServerPublic(overview.portfolioPublic);
    if (!isSaving) setIsPublic(overview.portfolioPublic);
  }

  const changeVisibility = async (portfolioPublic: boolean) => {
    setIsSaving(true);
    try {
      // Só o campo da visibilidade: a rota grava apenas o que foi enviado.
      await apiTryCatch.patch('/portfolio/me', { portfolioPublic });
      setIsPublic(portfolioPublic);
      toast.success(
        portfolioPublic
          ? 'Seu portfólio agora está público.'
          : 'Seu portfólio agora está privado.'
      );
      void queryClient.invalidateQueries({ queryKey: portfolioKeys.all });
      router.refresh();
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Não foi possível mudar a visibilidade.')
      );
    } finally {
      setIsSaving(false);
    }
  };

  const label = isPublic ? 'Público' : 'Privado';
  const visibilityButton = (
    <button
      type="button"
      disabled={isSaving}
      onClick={isPublic ? undefined : () => void changeVisibility(true)}
      aria-label={`Portfólio ${label}. Tornar ${isPublic ? 'privado' : 'público'}`}
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-60',
        isPublic
          ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
          : 'border-border bg-muted text-muted-foreground hover:bg-muted/70'
      )}
    >
      <span
        aria-hidden
        className={cn(
          'size-1.5 rounded-full',
          isPublic ? 'bg-emerald-600' : 'bg-muted-foreground'
        )}
      />
      {label}
    </button>
  );

  const pending = overview.checklist.filter(({ done }) => !done).length;
  const publicPath =
    isPublic && overview.username ? `/portfolio/${overview.username}` : null;

  return (
    <section
      aria-labelledby="meu-portfolio"
      className="space-y-4 rounded-xl border bg-card p-5 text-card-foreground"
    >
      <div className="flex items-center justify-between gap-2">
        <h2
          id="meu-portfolio"
          className="text-base font-semibold text-foreground"
        >
          Meu portfólio
        </h2>
        {isPublic ? (
          <AlertDialog>
            <AlertDialogTrigger asChild>{visibilityButton}</AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Tornar o portfólio privado?</AlertDialogTitle>
                <AlertDialogDescription>
                  Quem tiver o link deixa de ver o seu portfólio. Você pode
                  torná-lo público de novo quando quiser.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={() => void changeVisibility(false)}>
                  Tornar privado
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        ) : (
          visibilityButton
        )}
      </div>

      <ul className="space-y-2.5 text-xs">
        {overview.checklist.map(({ key, done, href }) => (
          <li key={key}>
            {done ? (
              <span className="flex items-center gap-2 text-foreground">
                <CheckCircle2
                  aria-hidden
                  className="size-4 shrink-0 text-emerald-600"
                />
                <span className="sr-only">Feito: </span>
                {ITEM_LABELS[key].done}
              </span>
            ) : (
              <Link
                href={href}
                className="group flex items-center gap-2 rounded-sm text-muted-foreground transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <Circle
                  aria-hidden
                  className="size-4 shrink-0 text-muted-foreground/60 group-hover:text-primary"
                />
                <span className="sr-only">Falta: </span>
                {ITEM_LABELS[key].todo}
              </Link>
            )}
          </li>
        ))}
      </ul>
      {pending === 0 && (
        <p className="text-xs text-muted-foreground">
          Tudo pronto no seu portfólio.
        </p>
      )}

      <div className="grid grid-cols-2 gap-2.5 border-t pt-4">
        {publicPath && (
          <a
            href={publicPath}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              ACTION_CLASS,
              'bg-primary-light text-primary hover:bg-primary-light/70'
            )}
          >
            Ver público
            <ArrowUpRight aria-hidden className="size-3.5" />
            <span className="sr-only">(abre em nova aba)</span>
          </a>
        )}
        <Link
          href="/dashboard/portfolio"
          className={cn(
            ACTION_CLASS,
            'border bg-card text-foreground hover:bg-muted',
            !publicPath && 'col-span-2'
          )}
        >
          <Pencil aria-hidden className="size-3.5" />
          Editar
        </Link>
      </div>
    </section>
  );
}
