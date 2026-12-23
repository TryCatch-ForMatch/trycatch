'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import { queryKeys } from '@/hooks/api/query-keys';
import type { Invite } from '@/types/interface/invite';
import type { Role } from '@/lib/roles';

export type InviteInput = {
  email: string;
  role: Role;
};

export type CreatedInvite = Pick<Invite, 'email' | 'code' | 'role'>;

/** Criação fica separada para o formulário não buscar a lista sem precisar. */
export function useCreateInvite() {
  const queryClient = useQueryClient();

  const { mutateAsync, isPending } = useMutation({
    mutationFn: async (values: InviteInput) => {
      const response = await apiTryCatch.post('/invite', values);
      return response.data.data as CreatedInvite;
    },
    // A resposta da criação não traz o convite completo: a lista é buscada de
    // novo.
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.invites }),
  });

  return { createInvite: mutateAsync, isCreating: isPending };
}

export function useInvites() {
  const queryClient = useQueryClient();
  const queryKey = queryKeys.invites;

  const { data, isPending, error } = useQuery({
    queryKey,
    queryFn: async () => {
      const response = await apiTryCatch.get<Invite[]>('/invite');
      return response.data ?? [];
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, values }: { id: string; values: InviteInput }) => {
      const response = await apiTryCatch.patch<Invite>(`/invite/${id}`, values);
      return response.data;
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<Invite[]>(queryKey, (current) =>
        (current ?? []).map((invite) =>
          invite.id === updated.id ? { ...invite, ...updated } : invite
        )
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiTryCatch.delete(`/invite/${id}`),
    onSuccess: (_response, id) => {
      queryClient.setQueryData<Invite[]>(queryKey, (current) =>
        (current ?? []).filter((invite) => invite.id !== id)
      );
    },
  });

  return {
    invites: data ?? [],
    isLoading: isPending,
    error,
    updateInvite: (id: string, values: InviteInput) =>
      updateMutation.mutateAsync({ id, values }),
    deleteInvite: deleteMutation.mutateAsync,
  };
}
