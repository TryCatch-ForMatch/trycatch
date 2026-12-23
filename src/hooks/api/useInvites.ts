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

export function useCreateInvite() {
  const queryClient = useQueryClient();

  const { mutateAsync, isPending } = useMutation({
    mutationFn: async (values: InviteInput) => {
      const response = await apiTryCatch.post('/invite', values);
      return response.data.data as CreatedInvite;
    },

    onSuccess: async () => {
      // Uma busca já pendente é anterior à criação: sem cancelar, o invalidate a reaproveita.
      await queryClient.cancelQueries({ queryKey: queryKeys.invites });
      await queryClient.invalidateQueries({ queryKey: queryKeys.invites });
    },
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
    onSuccess: async (updated) => {
      // Uma busca em andamento chegaria depois com a lista antiga e desfaria a edição.
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData<Invite[]>(queryKey, (current) =>
        (current ?? []).map((invite) =>
          invite.id === updated.id ? { ...invite, ...updated } : invite
        )
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiTryCatch.delete(`/invite/${id}`),
    onSuccess: async (_response, id) => {
      await queryClient.cancelQueries({ queryKey });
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
