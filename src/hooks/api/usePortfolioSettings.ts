'use client';

import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import {
  getApiErrorMessage,
  getApiErrorStatus,
} from '@/lib/axios/get-api-error-message';
import {
  createPortfolioSchema,
  type PortfolioFormData,
} from '@/lib/validations/portfolio.schema';
import type { MyProjectContribution } from '@/types/portfolio.types';
import { portfolioKeys } from './portfolioKeys';
import { queryKeys } from './query-keys';

const DEFAULT_VALUES: PortfolioFormData = {
  userName: '',
  bio: '',
  headline: '',
  github: '',
  linkedin: '',
  skills: [],
  portfolioPublic: false,
  showEmail: false,
  showGithub: false,
  showLinkedin: false,
  showProjects: false,
  showCertificates: false,
  showFeedback: false,
};

export type PortfolioSettings = {
  username: string | null;
  values: PortfolioFormData;
  /**
   * Projetos da pessoa com a contribuição (#1194). Vêm na mesma resposta de
   * `/portfolio/me`, mas ficam fora do formulário: cada projeto é salvo
   * separadamente, por `useContributions`.
   */
  contributions: MyProjectContribution[];
};

export async function fetchPortfolioSettings(): Promise<PortfolioSettings> {
  const { data } = await apiTryCatch.get('/portfolio/me');

  return {
    username: data.userName ?? null,
    values: {
      userName: data.userName ?? '',
      bio: data.bio ?? '',
      headline: data.headline ?? '',
      github: data.github ?? '',
      linkedin: data.linkedin ?? '',
      skills:
        data.skills?.map((item: { skill: { id: string } }) => item.skill.id) ??
        [],
      portfolioPublic: data.portfolioPublic ?? false,
      showEmail: data.showEmail ?? false,
      showGithub: data.showGithub ?? false,
      showLinkedin: data.showLinkedin ?? false,
      showProjects: data.showProjects ?? false,
      showCertificates: data.showCertificates ?? false,
      showFeedback: data.showFeedback ?? false,
    },
    contributions: data.contributions ?? [],
  };
}

export function usePortfolioSettings() {
  const queryClient = useQueryClient();

  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: portfolioKeys.settings(),
    queryFn: fetchPortfolioSettings,
  });

  const savedUsername = data?.username ?? '';
  const schema = useMemo(
    () => createPortfolioSchema(savedUsername),
    [savedUsername]
  );

  const form = useForm<PortfolioFormData>({
    resolver: zodResolver(schema),
    defaultValues: DEFAULT_VALUES,
    values: data?.values,
    resetOptions: { keepDirtyValues: true },
  });

  const { mutateAsync, isPending: isSaving } = useMutation({
    mutationFn: (values: PortfolioFormData) => {
      const { userName, ...rest } = values;
      // Sem mudança, o nome não vai: a API recusaria um nome antigo fora da
      // regra atual.
      return apiTryCatch.patch(
        '/portfolio/me',
        userName === savedUsername ? rest : values
      );
    },
    onSuccess: async (_response, values) => {
      // Uma busca que já estava em andamento chegaria depois com o nome antigo.
      await queryClient.cancelQueries({ queryKey: portfolioKeys.settings() });
      queryClient.setQueryData<PortfolioSettings>(
        portfolioKeys.settings(),
        (current) =>
          current
            ? { ...current, username: values.userName || null, values }
            : current
      );
      if (values.userName !== savedUsername) {
        queryClient.invalidateQueries({ queryKey: queryKeys.portfolios.all });
      }
      form.reset(values);
    },
  });

  async function onSubmit(values: PortfolioFormData) {
    try {
      await mutateAsync(values);
      toast.success('Alterações salvas com sucesso!');
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        'Erro ao salvar. Tente novamente.'
      );
      // O único conflito possível nesta rota é o nome de usuário em uso.
      if (getApiErrorStatus(error) === 409) {
        form.setError('userName', { message }, { shouldFocus: true });
      }
      toast.error(message);
    }
  }

  return {
    form,
    username: data?.username ?? null,
    isLoading: isPending,
    // Só a primeira busca bloqueia a página. Com dados já carregados, uma
    // falha numa nova busca mantém o formulário, sem perder o que foi editado.
    isError: isError && data === undefined,
    error,
    refetch,
    isSaving,
    onSubmit,
  };
}
