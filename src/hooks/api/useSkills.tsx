'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import { queryKeys } from '@/hooks/api/query-keys';
import type { ISkillsProps } from '@/types/interface/ISkills';
import { useMe } from './useMe';

export function useSkills() {
  const queryClient = useQueryClient();

  const { user, isLoading: loadingUser, error: userError } = useMe();

  const skillsQuery = useQuery<ISkillsProps[]>({
    queryKey: queryKeys.skills,
    queryFn: async () => {
      const response = await apiTryCatch.get('/skill');
      return response.data;
    },
  });

  const registerMutation = useMutation<
    ISkillsProps,
    Error,
    Partial<ISkillsProps>
  >({
    mutationFn: async (data) => {
      const response = await apiTryCatch.post('/skill', data);
      return response.data.data;
    },
    onSuccess: async (skill) => {
      queryClient.setQueryData<ISkillsProps[]>(
        queryKeys.skills,
        (current = []) => [...current, skill]
      );

      await queryClient.invalidateQueries({
        queryKey: queryKeys.skills,
      });
    },
  });

  const error =
    skillsQuery.error ?? userError ?? registerMutation.error ?? null;

  return {
    allSkills: skillsQuery.data ?? [],
    fetchAllSkills: skillsQuery.refetch,
    loadingSkills: skillsQuery.isLoading || loadingUser,
    registerSkills: registerMutation.mutateAsync,
    allUserSkills: user?.skills ?? [],
    error,
  };
}
