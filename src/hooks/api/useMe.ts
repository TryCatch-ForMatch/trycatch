'use client';

import { useQuery } from '@tanstack/react-query';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import type { User } from '@/types/interface/user';
import { queryKeys } from './query-keys';

/**
 * Dados de quem está logado, lidos do banco por `GET /api/user/me`.
 *
 * Não confundir com `useCurrentUser`, que lê id e papel da sessão de login e
 * não acompanha as alterações do perfil. Depois de salvar o perfil, invalide
 * `queryKeys.currentUser` para todas as telas que usam este hook se
 * atualizarem.
 */
export function useMe() {
  const { data, isPending, error } = useQuery({
    queryKey: queryKeys.currentUser,
    queryFn: async () => (await apiTryCatch.get<User>('/user/me')).data,
  });

  return { user: data ?? null, isLoading: isPending, error };
}
