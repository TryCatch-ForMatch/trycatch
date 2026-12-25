import { act, renderHook, waitFor } from '@testing-library/react';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import {
  useCreateInvite,
  useInvites,
  useSendInvite,
} from '@/hooks/api/useInvites';
import { queryKeys } from '@/hooks/api/query-keys';
import type { Invite } from '@/types/interface/invite';
import { createQueryWrapper } from './query-wrapper';

jest.mock('@/lib/axios/axiosTryCatch', () => ({
  apiTryCatch: {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  },
}));

const mockedApi = apiTryCatch as unknown as {
  get: jest.Mock;
  post: jest.Mock;
  patch: jest.Mock;
  delete: jest.Mock;
};

const ana: Invite = {
  id: 'i1',
  email: 'ana@example.com',
  code: 'code-ana',
  used: false,
  role: 'USER',
  sentAt: null,
};

const bruno: Invite = {
  id: 'i2',
  email: 'bruno@example.com',
  code: 'code-bruno',
  used: true,
  role: 'MENTOR',
  sentAt: '2026-12-21T18:00:00.000Z',
};

async function renderLoaded() {
  mockedApi.get.mockResolvedValue({ data: [ana, bruno] });
  const { Wrapper, queryClient } = createQueryWrapper();
  const { result } = renderHook(() => useInvites(), { wrapper: Wrapper });
  await waitFor(() => expect(result.current.isLoading).toBe(false));
  return { result, queryClient };
}

beforeEach(() => {
  jest.clearAllMocks();
});

/** Próxima busca da lista fica pendente até chamar `resolve` com a lista antiga. */
function holdNextListFetch() {
  let resolve: (list: Invite[]) => void = () => {};
  mockedApi.get.mockImplementationOnce(
    () => new Promise((done) => (resolve = (list) => done({ data: list })))
  );
  return (list: Invite[]) => resolve(list);
}

describe('useInvites (#867)', () => {
  it('carrega a lista de convites', async () => {
    const { result } = await renderLoaded();

    expect(mockedApi.get).toHaveBeenCalledWith('/invite');
    expect(result.current.invites).toEqual([ana, bruno]);
    expect(result.current.error).toBeNull();
  });

  it('expõe o erro quando a lista não carrega', async () => {
    mockedApi.get.mockRejectedValue(new Error('Network Error'));
    const { Wrapper } = createQueryWrapper();
    const { result } = renderHook(() => useInvites(), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.error).not.toBeNull());
    expect(result.current.invites).toEqual([]);
  });

  it('cria o convite, devolve o código e busca a lista de novo', async () => {
    mockedApi.get.mockResolvedValue({ data: [ana, bruno] });
    const { Wrapper } = createQueryWrapper();
    const { result } = renderHook(
      () => ({ list: useInvites(), create: useCreateInvite() }),
      { wrapper: Wrapper }
    );
    await waitFor(() => expect(result.current.list.isLoading).toBe(false));
    mockedApi.post.mockResolvedValue({
      data: {
        data: {
          id: 'i3',
          email: 'caio@example.com',
          code: 'abc',
          role: 'USER',
        },
      },
    });

    let created;
    await act(async () => {
      created = await result.current.create.createInvite({
        email: 'caio@example.com',
        role: 'USER',
      });
    });

    expect(mockedApi.post).toHaveBeenCalledWith('/invite', {
      email: 'caio@example.com',
      role: 'USER',
    });
    expect(created).toEqual({
      id: 'i3',
      email: 'caio@example.com',
      code: 'abc',
      role: 'USER',
    });
    await waitFor(() => expect(mockedApi.get).toHaveBeenCalledTimes(2));
  });

  it('atualiza o convite editado na lista', async () => {
    const { result, queryClient } = await renderLoaded();
    mockedApi.patch.mockResolvedValue({
      data: { ...ana, email: 'ana.souza@example.com', role: 'MENTOR' },
    });

    await act(() =>
      result.current.updateInvite('i1', {
        email: 'ana.souza@example.com',
        role: 'MENTOR',
      })
    );

    expect(mockedApi.patch).toHaveBeenCalledWith('/invite/i1', {
      email: 'ana.souza@example.com',
      role: 'MENTOR',
    });
    expect(queryClient.getQueryData(queryKeys.invites)).toEqual([
      { ...ana, email: 'ana.souza@example.com', role: 'MENTOR' },
      bruno,
    ]);
  });

  it('a edição mantém a data de um envio que terminou antes dela', async () => {
    const { result, queryClient } = await renderLoaded();
    const sentAt = '2026-12-23T12:00:00.000Z';
    queryClient.setQueryData(queryKeys.invites, [{ ...ana, sentAt }, bruno]);
    mockedApi.patch.mockResolvedValue({
      data: { ...ana, email: 'ana.souza@example.com', sentAt: null },
    });

    await act(() =>
      result.current.updateInvite('i1', {
        email: 'ana.souza@example.com',
        role: 'USER',
      })
    );

    expect(queryClient.getQueryData(queryKeys.invites)).toEqual([
      { ...ana, email: 'ana.souza@example.com', sentAt },
      bruno,
    ]);
  });

  it('tira da lista o convite excluído', async () => {
    const { result, queryClient } = await renderLoaded();
    mockedApi.delete.mockResolvedValue({ data: {} });

    await act(() => result.current.deleteInvite('i1'));

    expect(mockedApi.delete).toHaveBeenCalledWith('/invite/i1');
    expect(queryClient.getQueryData(queryKeys.invites)).toEqual([bruno]);
  });

  it('não mexe na lista quando a exclusão falha', async () => {
    const { result, queryClient } = await renderLoaded();
    mockedApi.delete.mockRejectedValue(new Error('Network Error'));

    await act(async () => {
      await expect(result.current.deleteInvite('i1')).rejects.toThrow();
    });

    expect(queryClient.getQueryData(queryKeys.invites)).toEqual([ana, bruno]);
  });

  it('não busca a lista de novo depois de editar sem busca em andamento', async () => {
    const { result } = await renderLoaded();
    mockedApi.patch.mockResolvedValue({ data: ana });

    await act(() =>
      result.current.updateInvite('i1', { email: ana.email, role: 'USER' })
    );

    expect(mockedApi.get).toHaveBeenCalledTimes(1);
  });

  describe('com uma busca da lista em andamento', () => {
    it('a edição não deixa de fora o convite que a criação acabou de buscar', async () => {
      const { result: list, queryClient } = await renderLoaded();
      const caio: Invite = { ...ana, id: 'i3', email: 'caio@example.com' };
      const edited = { ...ana, email: 'ana.souza@example.com' };
      // A busca disparada pela criação fica pendente e é cancelada pela edição.
      const resolveCreateFetch = holdNextListFetch();
      act(() => {
        void queryClient.invalidateQueries({ queryKey: queryKeys.invites });
      });
      mockedApi.patch.mockResolvedValue({ data: edited });
      mockedApi.get.mockResolvedValue({ data: [edited, bruno, caio] });

      await act(() =>
        list.current.updateInvite('i1', { email: edited.email, role: 'USER' })
      );
      await act(async () => resolveCreateFetch([ana, bruno, caio]));

      await waitFor(() =>
        expect(queryClient.getQueryData(queryKeys.invites)).toEqual([
          edited,
          bruno,
          caio,
        ])
      );
    });

    it('a resposta antiga não desfaz a edição', async () => {
      const { result, queryClient } = await renderLoaded();
      const resolveOld = holdNextListFetch();
      act(() => {
        void queryClient.refetchQueries({ queryKey: queryKeys.invites });
      });
      const edited = { ...ana, email: 'ana.souza@example.com' };
      mockedApi.patch.mockResolvedValue({ data: edited });
      mockedApi.get.mockResolvedValue({ data: [edited, bruno] });

      await act(() =>
        result.current.updateInvite('i1', { email: edited.email, role: 'USER' })
      );
      await act(async () => resolveOld([ana, bruno]));

      expect(queryClient.getQueryData(queryKeys.invites)).toEqual([
        edited,
        bruno,
      ]);
      await waitFor(() => expect(mockedApi.get).toHaveBeenCalledTimes(3));
      expect(queryClient.getQueryData(queryKeys.invites)).toEqual([
        edited,
        bruno,
      ]);
    });

    it('a resposta antiga não traz de volta o convite excluído', async () => {
      const { result, queryClient } = await renderLoaded();
      const resolveOld = holdNextListFetch();
      act(() => {
        void queryClient.refetchQueries({ queryKey: queryKeys.invites });
      });
      mockedApi.delete.mockResolvedValue({ data: {} });
      mockedApi.get.mockResolvedValue({ data: [bruno] });

      await act(() => result.current.deleteInvite('i1'));
      await act(async () => resolveOld([ana, bruno]));

      expect(queryClient.getQueryData(queryKeys.invites)).toEqual([bruno]);
      await waitFor(() => expect(mockedApi.get).toHaveBeenCalledTimes(3));
      expect(queryClient.getQueryData(queryKeys.invites)).toEqual([bruno]);
    });

    it('a criação busca a lista de novo em vez de aproveitar a busca anterior', async () => {
      const resolveOld = holdNextListFetch();
      const { Wrapper, queryClient } = createQueryWrapper();
      const { result } = renderHook(
        () => ({ list: useInvites(), create: useCreateInvite() }),
        { wrapper: Wrapper }
      );
      await waitFor(() => expect(mockedApi.get).toHaveBeenCalledTimes(1));
      const caio: Invite = { ...ana, id: 'i3', email: 'caio@example.com' };
      mockedApi.get.mockResolvedValue({ data: [ana, bruno, caio] });
      mockedApi.post.mockResolvedValue({
        data: { data: { email: caio.email, code: caio.code, role: caio.role } },
      });

      await act(async () => {
        await result.current.create.createInvite({
          email: caio.email,
          role: 'USER',
        });
      });
      await act(async () => resolveOld([ana, bruno]));

      await waitFor(() =>
        expect(queryClient.getQueryData(queryKeys.invites)).toEqual([
          ana,
          bruno,
          caio,
        ])
      );
    });
  });
});

describe('useSendInvite (#1179)', () => {
  async function renderWithList() {
    mockedApi.get.mockResolvedValue({ data: [ana, bruno] });
    const { Wrapper, queryClient } = createQueryWrapper();
    const { result } = renderHook(
      () => ({ list: useInvites(), send: useSendInvite() }),
      { wrapper: Wrapper }
    );
    await waitFor(() => expect(result.current.list.isLoading).toBe(false));
    return { result, queryClient };
  }

  it('envia e grava na lista a data devolvida pela API', async () => {
    const sentAt = '2026-12-23T12:00:00.000Z';
    mockedApi.post.mockResolvedValue({ data: { data: { id: 'i1', sentAt } } });
    const { result, queryClient } = await renderWithList();

    await act(() => result.current.send.sendInvite('i1'));

    expect(mockedApi.post).toHaveBeenCalledWith('/invite/i1/send');
    expect(queryClient.getQueryData(queryKeys.invites)).toEqual([
      { ...ana, sentAt },
      bruno,
    ]);
  });

  it('a resposta antiga da lista não desfaz o envio', async () => {
    const sentAt = '2026-12-23T12:00:00.000Z';
    const { result, queryClient } = await renderWithList();
    const resolveOld = holdNextListFetch();
    act(() => {
      void queryClient.refetchQueries({ queryKey: queryKeys.invites });
    });
    mockedApi.post.mockResolvedValue({ data: { data: { id: 'i1', sentAt } } });
    mockedApi.get.mockResolvedValue({ data: [{ ...ana, sentAt }, bruno] });

    await act(() => result.current.send.sendInvite('i1'));
    await act(async () => resolveOld([ana, bruno]));

    await waitFor(() => expect(mockedApi.get).toHaveBeenCalledTimes(3));
    expect(queryClient.getQueryData(queryKeys.invites)).toEqual([
      { ...ana, sentAt },
      bruno,
    ]);
  });

  it('não cria uma lista vazia no cache quando ela ainda não foi buscada', async () => {
    mockedApi.post.mockResolvedValue({
      data: { data: { id: 'i1', sentAt: '2026-12-23T12:00:00.000Z' } },
    });
    const { Wrapper, queryClient } = createQueryWrapper();
    const { result } = renderHook(() => useSendInvite(), { wrapper: Wrapper });

    await act(() => result.current.sendInvite('i1'));

    expect(queryClient.getQueryData(queryKeys.invites)).toBeUndefined();
  });

  it('informa qual convite está sendo enviado', async () => {
    let finish: (value: unknown) => void = () => {};
    mockedApi.post.mockReturnValue(
      new Promise((resolve) => {
        finish = resolve;
      })
    );
    const { result } = await renderWithList();

    let sending: Promise<unknown>;
    act(() => {
      sending = result.current.send.sendInvite('i1');
    });

    await waitFor(() => expect(result.current.send.isSending('i1')).toBe(true));
    expect(result.current.send.isSending('i2')).toBe(false);

    await act(async () => {
      finish({ data: { data: { id: 'i1', sentAt: null } } });
      await sending;
    });
    await waitFor(() =>
      expect(result.current.send.isSending('i1')).toBe(false)
    );
  });

  it('não mexe na lista quando o envio falha', async () => {
    mockedApi.post.mockRejectedValue(new Error('Bad Gateway'));
    const { result, queryClient } = await renderWithList();

    await act(async () => {
      await expect(result.current.send.sendInvite('i1')).rejects.toThrow();
    });

    expect(queryClient.getQueryData(queryKeys.invites)).toEqual([ana, bruno]);
  });
});
