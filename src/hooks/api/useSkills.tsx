'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import { queryKeys } from '@/hooks/api/query-keys';
import { ISkillsProps, IUserSkills } from '@/types/interface/ISkills';

export function useSkills() {
  const queryClient = useQueryClient();

  const skillsQuery = useQuery<ISkillsProps[]>({
    queryKey: queryKeys.skills,
    queryFn: async () => {
      const response = await apiTryCatch.get('/skill');
      return response.data;
    },
  });

  const userSkillsQuery = useQuery<IUserSkills[]>({
    queryKey: ['user', 'me', 'skills'],
    queryFn: async () => {
      const response = await apiTryCatch.get('/user/me');
      return response.data.skills;
    },
  });

  const registerMutation = useMutation<ISkillsProps, Error, Partial<ISkillsProps>>({
    mutationFn: async (data) => {
      const response = await apiTryCatch.post('/skill', data);
      return response.data.data ?? response.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.skills });
    },
  });

  const error =
    skillsQuery.error ?? userSkillsQuery.error ?? registerMutation.error ?? null;

  return {
    allSkills: skillsQuery.data ?? [],
    fetchAllSkills: skillsQuery.refetch,
    loadingSkills: skillsQuery.isLoading || userSkillsQuery.isLoading,
    registerSkills: registerMutation.mutateAsync,
    allUserSkills: userSkillsQuery.data ?? [],
    error,
  };
}