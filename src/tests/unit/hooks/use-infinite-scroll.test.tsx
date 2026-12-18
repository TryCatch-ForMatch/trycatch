import { act, renderHook, waitFor } from '@testing-library/react';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';
import { createQueryWrapper } from './query-wrapper';

// O jsdom não tem IntersectionObserver: este falso guarda cada observador
// para o teste dizer quando o marcador do fim da lista aparece na tela.
type ObserverCallback = (entries: { isIntersecting: boolean }[]) => void;

const observers: {
  callback: ObserverCallback;
  options?: IntersectionObserverInit;
  disconnect: jest.Mock;
}[] = [];

class FakeIntersectionObserver {
  disconnect = jest.fn();
  constructor(callback: ObserverCallback, options?: IntersectionObserverInit) {
    observers.push({ callback, options, disconnect: this.disconnect });
  }
  observe() {}
  unobserve() {}
  takeRecords() {
    return [];
  }
}

const latestObserver = () => observers[observers.length - 1];

function page(items: string[], nextCursor: string | null) {
  return {
    data: { items, nextCursor, hasNextPage: nextCursor !== null },
  };
}

beforeAll(() => {
  Object.defineProperty(window, 'IntersectionObserver', {
    configurable: true,
    writable: true,
    value: FakeIntersectionObserver,
  });
});

beforeEach(() => {
  observers.length = 0;
});

async function renderWithSentinel(
  fetcher: jest.Mock,
  options: { scrollThreshold?: number } = {}
) {
  const { Wrapper } = createQueryWrapper();
  const queryKey = ['teste-infinite'];
  const { result } = renderHook(
    () =>
      useInfiniteScroll<string>({
        queryKey,
        fetcher,
        ...options,
      }),
    { wrapper: Wrapper }
  );

  await waitFor(() => expect(result.current.isLoading).toBe(false));
  act(() => result.current.sentinelRef(document.createElement('div')));
  return { result };
}

describe('useInfiniteScroll (#1097)', () => {
  it('busca a próxima página quando o fim da lista aparece na tela', async () => {
    const fetcher = jest
      .fn()
      .mockResolvedValueOnce(page(['a', 'b'], 'cursor-2'))
      .mockResolvedValueOnce(page(['c'], null));

    const { result } = await renderWithSentinel(fetcher);
    expect(result.current.flatData).toEqual(['a', 'b']);

    act(() => latestObserver().callback([{ isIntersecting: true }]));

    await waitFor(() =>
      expect(result.current.flatData).toEqual(['a', 'b', 'c'])
    );
    expect(fetcher).toHaveBeenLastCalledWith('cursor-2');
  });

  it('volta a observar depois de cada página, mesmo sem ver o "carregando"', async () => {
    const fetcher = jest
      .fn()
      .mockResolvedValueOnce(page(['a'], 'cursor-2'))
      .mockResolvedValueOnce(page(['b'], 'cursor-3'));

    const { result } = await renderWithSentinel(fetcher);
    const firstObserver = latestObserver();

    // A página chega dentro do mesmo act: o estado "carregando" nunca chega
    // a ser renderizado, como quando a resposta volta muito rápido.
    await act(async () => {
      firstObserver.callback([{ isIntersecting: true }]);
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(result.current.flatData).toEqual(['a', 'b']);
    expect(latestObserver()).not.toBe(firstObserver);
    expect(firstObserver.disconnect).toHaveBeenCalled();
  });

  it('não busca enquanto o fim da lista está fora da tela', async () => {
    const fetcher = jest.fn().mockResolvedValueOnce(page(['a'], 'cursor-2'));

    await renderWithSentinel(fetcher);
    act(() => latestObserver().callback([{ isIntersecting: false }]));

    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('não observa quando não há próxima página', async () => {
    const fetcher = jest.fn().mockResolvedValueOnce(page(['a'], null));

    const { result } = await renderWithSentinel(fetcher);

    expect(result.current.hasNextPage).toBe(false);
    expect(observers).toHaveLength(0);
  });

  it('começa a buscar antes do fim, pela margem de scrollThreshold', async () => {
    const fetcher = jest.fn().mockResolvedValueOnce(page(['a'], 'cursor-2'));

    await renderWithSentinel(fetcher, { scrollThreshold: 250 });

    expect(latestObserver().options?.rootMargin).toBe('0px 0px 250px 0px');
  });
});
