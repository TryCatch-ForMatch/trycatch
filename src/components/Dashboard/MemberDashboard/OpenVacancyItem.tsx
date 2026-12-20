'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
import { Button } from '@/components/ui/button';
import { useInvalidateProjects } from '@/hooks/api/useProjects';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import { getApiErrorMessage } from '@/lib/axios/get-api-error-message';
import type { OpenVacancy } from '@/lib/open-vacancies.service';
import { formatDeadline } from './format-date';
import { StackBadge } from './StackBadge';

interface OpenVacancyItemProps {
  readonly vacancy: OpenVacancy;
}

/**
 * Vaga aberta no card "Meus projetos" (#1160). "Assumir vaga" pede
 * confirmação e usa `POST /api/stack-taken`, com as regras da API; depois a
 * página busca de novo os projetos e as vagas.
 */
export function OpenVacancyItem({ vacancy }: OpenVacancyItemProps) {
  const router = useRouter();
  const invalidateProjects = useInvalidateProjects();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleTake = async () => {
    setIsSubmitting(true);
    try {
      const response = await apiTryCatch.post('/stack-taken', {
        projectId: vacancy.projectId,
        projectStackId: vacancy.projectStackId,
        stackId: vacancy.stackId,
      });
      toast.success(response?.data?.message || 'Vaga assumida.');
      void invalidateProjects();
      router.refresh();
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, 'Não foi possível assumir a vaga.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <li className="flex flex-col justify-between gap-3 rounded-xl border bg-card p-4 sm:flex-row sm:items-center">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-base leading-snug font-semibold text-foreground">
            <Link
              href={`/dashboard/team-projects/${vacancy.projectId}`}
              className="rounded-sm hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              {vacancy.projectName}
            </Link>
          </h3>
          <StackBadge>{vacancy.stackName}</StackBadge>
        </div>
        <p className="line-clamp-2 text-xs text-muted-foreground">
          {vacancy.projectDescription} · Prazo:{' '}
          {formatDeadline(vacancy.deadline)}
        </p>
      </div>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button
            size="sm"
            className="h-auto shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Assumindo...' : 'Assumir vaga'}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Assumir a vaga de {vacancy.stackName}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Você entra na equipe do projeto {vacancy.projectName} com a stack{' '}
              {vacancy.stackName}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => void handleTake()}>
              Assumir vaga
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </li>
  );
}
