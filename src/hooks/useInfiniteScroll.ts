import { useEffect, useState } from 'react';
import {
  useInfiniteQuery,
  keepPreviousData,
  type QueryKey,
} from '@tanstack/react-query';

// Contrato mínimo que o fetcher deve retornar —
// corresponde ao PaginatedResponse<T> do backend
export interface InfiniteScrollPage<T> {
  data: {
    items: T[];
    nextCursor: string | null;
    hasNextPage: boolean;
  };
}

export interface UseInfiniteScrollOptions<T> {
  // queryKey deve incluir os filtros ativos para que o react-query
  // refaça o fetch automaticamente quando eles mudarem
  queryKey: QueryKey;
  // Função que busca uma página. Recebe o cursor da próxima página
  // (undefined na primeira carga) e retorna a resposta paginada.
  fetcher: (cursor: string | undefined) => Promise<InfiniteScrollPage<T>>;
  // Quantos px antes de o fim da lista aparecer na tela o próximo fetch
  // começa. Default: 400px
  scrollThreshold?: number;
  // Quantos itens buscar por página. Default: 20
  take?: number;
  // Desabilita o fetch (útil enquanto um modal está aberto, por ex.)
  enabled?: boolean;
}

export interface UseInfiniteScrollResult<T> {
  // Todos os itens de todas as páginas achatados em um array
  flatData: T[];
  // Se está carregando a primeira página
  isLoading: boolean;
  // Se está carregando mais páginas (scroll)
  isFetchingNextPage: boolean;
  // Se há mais páginas disponíveis
  hasNextPage: boolean;
  // Ref do marcador no fim da lista. Quando ele chega perto da tela, a
  // próxima página é buscada. A lista usa a rolagem do navegador (#1097).
  sentinelRef: (el: HTMLDivElement | null) => void;
  // Erro, se houver
  error: Error | null;
}

//
// Hook genérico de scroll infinito com cursor pagination.
//
// Dependências:
//   npm install @tanstack/react-query@5
//
// Uso:
//   const result = useInfiniteScroll({
//     queryKey: queryKeys.portfolios.list(filters),
//     fetcher: (cursor) => fetch(`/api/portfolios?cursor=${cursor ?? ''}`).then(r => r.json()),
//   })
export function useInfiniteScroll<T>({
  queryKey,
  fetcher,
  scrollThreshold = 400,
  enabled = true,
}: UseInfiniteScrollOptions<T>): UseInfiniteScrollResult<T> {
  const [sentinel, setSentinel] = useState<HTMLDivElement | null>(null);

  const {
    data,
    fetchNextPage,
    isFetchingNextPage,
    isLoading,
    hasNextPage,
    error,
  } = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam }) => fetcher(pageParam as string | undefined),
    initialPageParam: undefined as string | undefined,
    // O backend retorna nextCursor — passamos direto como próximo pageParam
    getNextPageParam: (lastPage) =>
      lastPage.data.hasNextPage
        ? (lastPage.data.nextCursor ?? undefined)
        : undefined,
    // Mantém dados anteriores enquanto carrega a próxima página
    // evita flash de "vazio" ao mudar filtros
    placeholderData: keepPreviousData,
    enabled,
    // Sem retries automáticos — erros devem surfaçar imediatamente
    // para que o consumer possa exibir o errorState sem esperar tentativas
    retry: false,
    // Não refaz fetch ao voltar para a aba — dados de listagem raramente mudam
    refetchOnWindowFocus: false,
  });

  // Achata todas as páginas em um único array
  const flatData: T[] = data?.pages.flatMap((page) => page.data.items) ?? [];

  // Quantas páginas já chegaram — muda a cada página nova, mesmo quando a
  // resposta volta tão rápido que o estado "carregando" nem é renderizado.
  const loadedPages = data?.pages.length ?? 0;

  // Observa o marcador no fim da lista. O observador é recriado a cada página
  // carregada: se o marcador ainda estiver visível (poucos itens na tela), a
  // próxima página é buscada logo em seguida.
  useEffect(() => {
    if (!sentinel || !hasNextPage || isFetchingNextPage) return;
    if (typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          fetchNextPage();
        }
      },
      { rootMargin: `0px 0px ${scrollThreshold}px 0px` }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [
    sentinel,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    scrollThreshold,
    loadedPages,
  ]);

  return {
    flatData,
    isLoading,
    isFetchingNextPage,
    hasNextPage: hasNextPage ?? false,
    sentinelRef: setSentinel,
    error: error as Error | null,
  };
}
