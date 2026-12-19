'use client';

import {
  environmentManager,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Evita refetch imediato no cliente após SSR
        staleTime: 60 * 1000, // 1 minuto
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined = undefined;
// Dono do cache do navegador: id de quem estava logado quando os dados foram
// buscados. `null` = ninguém logado; `undefined` = ainda não se sabe.
let browserCacheOwner: string | null | undefined = undefined;

/**
 * No navegador, o QueryClient vive enquanto a aba estiver aberta: sair do
 * dashboard e voltar não o recria. Se quem está logado mudou sem recarregar a
 * página (sessão expirou e outra pessoa entrou na mesma aba), o cache antigo é
 * descartado antes de qualquer tela ler dele (#991).
 *
 * `userId` omitido (páginas públicas, como /portfolios) não troca o dono.
 */
function getQueryClient(userId?: string | null) {
  if (environmentManager.isServer()) {
    // Servidor: cria um novo QueryClient a cada request
    return makeQueryClient();
  }

  const ownerChanged =
    userId !== undefined &&
    browserCacheOwner !== undefined &&
    browserCacheOwner !== userId;

  // Cliente: reutiliza o mesmo QueryClient enquanto a pessoa for a mesma
  if (!browserQueryClient || ownerChanged) {
    browserQueryClient?.clear();
    browserQueryClient = makeQueryClient();
  }
  if (userId !== undefined) browserCacheOwner = userId;

  return browserQueryClient;
}

export default function QueryProvider({
  children,
  userId,
}: {
  children: React.ReactNode;
  /** Id de quem está logado; `null` sem sessão. Omita em páginas públicas. */
  userId?: string | null;
}) {
  const queryClient = getQueryClient(userId);

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
