'use client';

import {
  useIsMutating,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import type {
  CreateFeedbackData,
  CreateFeedbackReportData,
} from '@/lib/validations/feedback.schema';
import type {
  PendingFeedbackProject,
  ReceivedFeedbackProject,
} from '@/types/feedback.types';
import { queryKeys } from './query-keys';

/** Colegas que a pessoa logada ainda não avaliou, por projeto. */
export function usePendingFeedback() {
  const { data, isPending, error, refetch } = useQuery({
    queryKey: queryKeys.feedback.pending(),
    queryFn: async () => {
      const response = await apiTryCatch.get<{
        data: PendingFeedbackProject[];
      }>('/feedback/pending');
      return response.data.data ?? [];
    },
  });

  return { projects: data ?? [], isLoading: isPending, error, refetch };
}

/** Avaliações recebidas pela pessoa logada, por projeto, com a liberação. */
export function useReceivedFeedback() {
  const { data, isPending, error, refetch } = useQuery({
    queryKey: queryKeys.feedback.received(),
    queryFn: async () => {
      const response = await apiTryCatch.get<{
        data: ReceivedFeedbackProject[];
      }>('/feedback/received');
      return response.data.data ?? [];
    },
  });

  return { projects: data ?? [], isLoading: isPending, error, refetch };
}

/** Publica ou tira do portfólio um texto recebido. */
export function useUpdateFeedbackPublication() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, published }: { id: string; published: boolean }) =>
      apiTryCatch.patch(`/feedback/${id}/publication`, { published }),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: queryKeys.feedback.received(),
      }),
  });
}

/** Envia a avaliação de um colega. Ao dar certo, atualiza as pendências. */
export function useSendFeedback() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: queryKeys.feedback.send(),
    mutationFn: (feedback: CreateFeedbackData) =>
      apiTryCatch.post('/feedback', feedback),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.feedback.all }),
  });
}

/**
 * Se há uma avaliação sendo enviada. A lista usa isso para não fechar o
 * formulário no meio do envio: fechado, ele não mostraria um erro.
 */
export function useIsSendingFeedback() {
  return useIsMutating({ mutationKey: queryKeys.feedback.send() }) > 0;
}

/** Registra uma denúncia. Não muda nada que a pessoa vê, então não invalida. */
export function useReportFeedback() {
  return useMutation({
    mutationFn: (report: CreateFeedbackReportData) =>
      apiTryCatch.post('/feedback/report', report),
  });
}
