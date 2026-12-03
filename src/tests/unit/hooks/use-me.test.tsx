import { renderHook, waitFor } from '@testing-library/react';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import { queryKeys } from '@/hooks/api/query-keys';
import { useMe } from '@/hooks/api/useMe';
import { createQueryWrapper } from './query-wrapper';

jest.mock('@/lib/axios/axiosTryCatch', () => ({
  apiTryCatch: { get: jest.fn() },
}));

const mockedGet = apiTryCatch.get as jest.Mock;

const me = {
  id: 'user-1',
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  avatar: 'https://res.cloudinary.com/demo/image/upload/v1/avatars/user-1.png',
};

function renderMe() {
  const { queryClient, Wrapper } = createQueryWrapper();
  const { result } = renderHook(() => useMe(), { wrapper: Wrapper });
  return { result, queryClient };
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe('useMe', () => {
  it('busca quem está logado em /user/me', async () => {
    mockedGet.mockResolvedValue({ data: me });

    const { result } = renderMe();

    expect(result.current.isLoading).toBe(true);
    expect(result.current.user).toBeNull();

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(mockedGet).toHaveBeenCalledWith('/user/me');
    expect(result.current.user).toEqual(me);
    expect(result.current.error).toBeNull();
  });

  it('guarda os dados na chave currentUser', async () => {
    mockedGet.mockResolvedValue({ data: me });

    const { result, queryClient } = renderMe();

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(queryClient.getQueryData(queryKeys.currentUser)).toEqual(me);
  });

  it('devolve o erro quando a busca falha', async () => {
    const failure = new Error('Falhou');
    mockedGet.mockRejectedValue(failure);

    const { result } = renderMe();

    await waitFor(() => expect(result.current.error).toBe(failure));
    expect(result.current.user).toBeNull();
  });

  it('busca de novo quando a chave é invalidada', async () => {
    mockedGet.mockResolvedValue({ data: me });
    const { result, queryClient } = renderMe();
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    const updated = { ...me, name: 'Ada King' };
    mockedGet.mockResolvedValue({ data: updated });
    await queryClient.invalidateQueries({ queryKey: queryKeys.currentUser });

    await waitFor(() => expect(result.current.user).toEqual(updated));
    expect(mockedGet).toHaveBeenCalledTimes(2);
  });
});
