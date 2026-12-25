'use client';

import {
  useMutation,
  useMutationState,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import { queryKeys } from '@/hooks/api/query-keys';
import type { Invite } from '@/types/interface/invite';
import type { Role } from '@/lib/roles';

export type InviteInput = {
  email: string;
  role: Role;
};

export type CreatedInvite = Pick<Invite, 'id' | 'email' | 'code' | 'role'>;

type SentInvite = Pick<Invite, 'id' | 'sentAt'>;

// A busca pendente é cancelada para não chegar depois e desfazer a mudança. Como
// ela pode trazer o que o cache ainda não tem (um convite recém-criado), a lista
// é buscada de novo depois. Sem lista no cache, não há o que mudar: gravar uma
// lista vazia esconderia os convites que existem.
async function updateInviteList(
  queryClient: QueryClient,
  change: (list: Invite[]) => Invite[]
) {
  const queryKey = queryKeys.invites;
  const wasFetching = queryClient.isFetching({ queryKey }) > 0;
  await queryClient.cancelQueries({ queryKey });
  queryClient.setQueryData<Invite[]>(
    queryKey,
    (current) => current && change(current)
  );
  if (wasFetching) void queryClient.invalidateQueries({ queryKey });
}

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
      void queryClient.invalidateQueries({ queryKey: queryKeys.invites });
    },
  });

  return { createInvite: mutateAsync, isCreating: isPending };
}

export function useSendInvite() {
  const queryClient = useQueryClient();

  const { mutateAsync } = useMutation({
    mutationKey: queryKeys.inviteSend,
    mutationFn: async (id: string) => {
      const response = await apiTryCatch.post(`/invite/${id}/send`);
      return response.data.data as SentInvite;
    },
    onSuccess: (sent) =>
      updateInviteList(queryClient, (list) =>
        list.map((invite) =>
          invite.id === sent.id ? { ...invite, sentAt: sent.sentAt } : invite
        )
      ),
  });

  // Vale para envios feitos em qualquer componente da tela: o formulário e a
  // lista usam instâncias diferentes deste hook.
  const sendingIds = useMutationState({
    filters: { mutationKey: queryKeys.inviteSend, status: 'pending' },
    select: (mutation) => mutation.state.variables as string,
  });

  return {
    sendInvite: mutateAsync,
    isSending: (id: string) => sendingIds.includes(id),
  };
}

export function useInvites() {
  const queryClient = useQueryClient();

  const { data, isPending, error } = useQuery({
    queryKey: queryKeys.invites,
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
    onSuccess: (updated) =>
      updateInviteList(queryClient, (list) =>
        list.map((invite) =>
          // Só os campos editados: a resposta pode trazer um `sentAt` anterior a
          // um envio que terminou nesse meio-tempo.
          invite.id === updated.id
            ? { ...invite, email: updated.email, role: updated.role }
            : invite
        )
      ),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiTryCatch.delete(`/invite/${id}`),
    onSuccess: (_response, id) =>
      updateInviteList(queryClient, (list) =>
        list.filter((invite) => invite.id !== id)
      ),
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
