'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import type { ContributionRequest } from '@/lib/validations/contribution.schema';
import type { MyProjectContribution } from '@/types/portfolio.types';
import { portfolioKeys } from './portfolioKeys';
import {
  fetchPortfolioSettings,
  type PortfolioSettings,
} from './usePortfolioSettings';

type SavedContribution = {
  projectId: string;
  text: string | null;
  skillIds: string[];
  updatedAt: string;
};

type ApiResponse<T> = { message?: string; data?: T | null };

/**
 * Contribuição da pessoa em cada projeto, em Meu portfólio (#1194). Lê da
 * mesma query de `usePortfolioSettings`, sem buscar `/portfolio/me` de novo.
 * Salvar e apagar atualizam só o projeto mexido no cache, sem mexer no
 * formulário do portfólio.
 */
export function useContributions() {
  const queryClient = useQueryClient();
  const queryKey = portfolioKeys.settings();

  const { data, isPending, isError } = useQuery({
    queryKey,
    queryFn: fetchPortfolioSettings,
    select: (settings) => settings.contributions,
  });

  async function updateProject(
    projectId: string,
    changes: Pick<MyProjectContribution, 'text' | 'skillIds' | 'updatedAt'>
  ) {
    // Uma busca que já estava em andamento chegaria depois com os dados de
    // antes e desfaria o que acabou de ser salvo.
    await queryClient.cancelQueries({ queryKey });
    queryClient.setQueryData<PortfolioSettings>(queryKey, (current) =>
      current
        ? {
            ...current,
            contributions: current.contributions.map((project) =>
              project.projectId === projectId
                ? { ...project, ...changes }
                : project
            ),
          }
        : current
    );
  }

  const saveMutation = useMutation({
    mutationFn: async ({
      projectId,
      input,
    }: {
      projectId: string;
      input: ContributionRequest;
    }) => {
      const response = await apiTryCatch.put<ApiResponse<SavedContribution>>(
        `/portfolio/me/contributions/${projectId}`,
        input
      );
      return response.data;
    },
    onSuccess: (response, { projectId }) => {
      const saved = response.data;
      // Sem texto e sem skills, a API apaga e devolve `data: null`.
      return updateProject(
        projectId,
        saved
          ? {
              text: saved.text,
              skillIds: saved.skillIds,
              updatedAt: saved.updatedAt,
            }
          : { text: null, skillIds: [], updatedAt: null }
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (projectId: string) => {
      const response = await apiTryCatch.delete<ApiResponse<null>>(
        `/portfolio/me/contributions/${projectId}`
      );
      return response.data;
    },
    onSuccess: (_response, projectId) =>
      updateProject(projectId, { text: null, skillIds: [], updatedAt: null }),
  });

  return {
    projects: data ?? [],
    isLoading: isPending,
    // Com dados já carregados, uma falha numa nova busca não tira os
    // formulários da tela: quem está escrevendo não perde o texto.
    isError: isError && data === undefined,
    saveContribution: (projectId: string, input: ContributionRequest) =>
      saveMutation.mutateAsync({ projectId, input }),
    deleteContribution: (projectId: string) =>
      deleteMutation.mutateAsync(projectId),
  };
}
