import { render, screen } from '@testing-library/react';
import { useQueryClient } from '@tanstack/react-query';

import QueryProvider from '@/providers/query.provider';

const KEY = ['dados-da-pessoa'];

// Grava um dado no cache ao montar, como se uma tela tivesse buscado.
function Writer({ value }: { value: string }) {
  const queryClient = useQueryClient();
  queryClient.setQueryData(KEY, value);
  return null;
}

// Mostra o que está no cache, ou "vazio".
function Reader() {
  const queryClient = useQueryClient();
  return <p>{queryClient.getQueryData<string>(KEY) ?? 'vazio'}</p>;
}

// O QueryClient do navegador vive no módulo e passa de um teste para o outro.
// Por isso cada teste usa pessoas com ids só dele.
// Simula sair do dashboard e voltar: desmonta o provider e monta de novo.
function visitAs(userId: string | null | undefined, child: React.ReactNode) {
  return render(<QueryProvider userId={userId}>{child}</QueryProvider>);
}

describe('QueryProvider — cache por pessoa (#991)', () => {
  it('descarta o cache quando outra pessoa entra na mesma aba', () => {
    visitAs('pessoa-a1', <Writer value="dados de A" />).unmount();

    visitAs('pessoa-b1', <Reader />);

    expect(screen.getByText('vazio')).toBeInTheDocument();
  });

  it('mantém o cache quando a mesma pessoa volta ao dashboard', () => {
    visitAs('pessoa-a2', <Writer value="dados de A" />).unmount();

    visitAs('pessoa-a2', <Reader />);

    expect(screen.getByText('dados de A')).toBeInTheDocument();
  });

  it('páginas públicas, sem userId, não trocam o dono do cache', () => {
    visitAs('pessoa-a3', <Writer value="dados de A" />).unmount();
    visitAs(undefined, <Reader />).unmount();

    visitAs('pessoa-b3', <Reader />);

    expect(screen.getByText('vazio')).toBeInTheDocument();
  });

  it('descarta o cache quando a sessão some', () => {
    visitAs('pessoa-a4', <Writer value="dados de A" />).unmount();

    visitAs(null, <Reader />);

    expect(screen.getByText('vazio')).toBeInTheDocument();
  });
});
