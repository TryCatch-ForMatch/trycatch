import { act, renderHook, waitFor } from '@testing-library/react';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import { queryKeys } from '@/hooks/api/query-keys';
import {
  useIsSendingFeedback,
  usePendingFeedback,
  useReceivedFeedback,
  useReportFeedback,
  useSendFeedback,
  useUpdateFeedbackPublication,
} from '@/hooks/api/useFeedback';
import { createQueryWrapper } from './query-wrapper';

jest.mock('@/lib/axios/axiosTryCatch', () => ({
  apiTryCatch: { get: jest.fn(), post: jest.fn(), patch: jest.fn() },
}));

const mockedGet = apiTryCatch.get as jest.Mock;
const mockedPost = apiTryCatch.post as jest.Mock;
const mockedPatch = apiTryCatch.patch as jest.Mock;

const pendingProject = {
  projectId: 'p1',
  projectName: 'Projeto',
  windowClosesAt: '2026-12-15T12:00:00.000Z',
  teammatesCount: 1,
  givenCount: 0,
  requiredToRelease: 1,
  remainingToRelease: 1,
  pending: [{ id: 'ana', name: 'Ana Souza', avatar: null, stacks: ['UX'] }],
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe('usePendingFeedback', () => {
  it('busca as pendências e devolve a lista de projetos', async () => {
    mockedGet.mockResolvedValue({ data: { data: [pendingProject] } });
    const { queryClient, Wrapper } = createQueryWrapper();

    const { result } = renderHook(() => usePendingFeedback(), {
      wrapper: Wrapper,
    });

    expect(result.current.isLoading).toBe(true);
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(mockedGet).toHaveBeenCalledWith('/feedback/pending');
    expect(result.current.projects).toEqual([pendingProject]);
    expect(queryClient.getQueryData(queryKeys.feedback.pending())).toEqual([
      pendingProject,
    ]);
  });

  it('devolve lista vazia quando a API não traz dados', async () => {
    mockedGet.mockResolvedValue({ data: { data: null } });
    const { Wrapper } = createQueryWrapper();

    const { result } = renderHook(() => usePendingFeedback(), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.projects).toEqual([]);
  });

  it('devolve o erro quando a busca falha', async () => {
    const failure = new Error('Falhou');
    mockedGet.mockRejectedValue(failure);
    const { Wrapper } = createQueryWrapper();

    const { result } = renderHook(() => usePendingFeedback(), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(result.current.error).toBe(failure));
    expect(result.current.projects).toEqual([]);
  });
});

describe('useSendFeedback', () => {
  it('envia a avaliação e atualiza as pendências', async () => {
    mockedPost.mockResolvedValue({ data: {} });
    const { queryClient, Wrapper } = createQueryWrapper();
    const invalidate = jest.spyOn(queryClient, 'invalidateQueries');
    const feedback = {
      projectId: 'p1',
      toUserId: 'ana',
      attributes: [],
      comment: undefined,
    };

    const { result } = renderHook(() => useSendFeedback(), {
      wrapper: Wrapper,
    });
    await act(() => result.current.mutateAsync(feedback));

    expect(mockedPost).toHaveBeenCalledWith('/feedback', feedback);
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: queryKeys.feedback.all,
    });
  });
});

describe('useReportFeedback', () => {
  it('envia a denúncia sem mexer no cache', async () => {
    mockedPost.mockResolvedValue({ data: {} });
    const { queryClient, Wrapper } = createQueryWrapper();
    const invalidate = jest.spyOn(queryClient, 'invalidateQueries');
    const report = {
      type: 'TEAM_MEMBER' as const,
      projectId: 'p1',
      reportedUserId: 'ana',
      reason: 'Motivo.',
    };

    const { result } = renderHook(() => useReportFeedback(), {
      wrapper: Wrapper,
    });
    await act(() => result.current.mutateAsync(report));

    expect(mockedPost).toHaveBeenCalledWith('/feedback/report', report);
    expect(invalidate).not.toHaveBeenCalled();
  });
});

describe('useIsSendingFeedback', () => {
  it('fica verdadeiro enquanto uma avaliação está sendo enviada', async () => {
    let finishRequest: (value: unknown) => void = () => {};
    mockedPost.mockReturnValue(
      new Promise((resolve) => {
        finishRequest = resolve;
      })
    );
    const { Wrapper } = createQueryWrapper();

    const { result } = renderHook(
      () => ({ send: useSendFeedback(), sending: useIsSendingFeedback() }),
      { wrapper: Wrapper }
    );
    expect(result.current.sending).toBe(false);

    act(() => {
      result.current.send.mutate({
        projectId: 'p1',
        toUserId: 'ana',
        attributes: [],
        comment: undefined,
      });
    });
    await waitFor(() => expect(result.current.sending).toBe(true));

    await act(async () => finishRequest({ data: {} }));
    await waitFor(() => expect(result.current.sending).toBe(false));
  });
});

const receivedProject = {
  projectId: 'p1',
  projectName: 'Projeto',
  windowClosesAt: '2026-12-15T12:00:00.000Z',
  status: 'RELEASED' as const,
  releasedByRequest: false,
  receivedCount: 1,
  teammatesCount: 1,
  givenCount: 1,
  requiredToRelease: 1,
  remainingToRelease: 0,
  feedbacks: [
    {
      id: 'f1',
      attributes: ['APOIA_A_EQUIPE' as const],
      comment: 'Ajudou muito.',
      publishedByReceiver: false,
    },
  ],
};

describe('useReceivedFeedback', () => {
  it('busca as avaliações recebidas e devolve a lista de projetos', async () => {
    mockedGet.mockResolvedValue({ data: { data: [receivedProject] } });
    const { queryClient, Wrapper } = createQueryWrapper();

    const { result } = renderHook(() => useReceivedFeedback(), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(mockedGet).toHaveBeenCalledWith('/feedback/received');
    expect(result.current.projects).toEqual([receivedProject]);
    expect(queryClient.getQueryData(queryKeys.feedback.received())).toEqual([
      receivedProject,
    ]);
  });

  it('devolve lista vazia quando a API não traz dados', async () => {
    mockedGet.mockResolvedValue({ data: { data: null } });
    const { Wrapper } = createQueryWrapper();

    const { result } = renderHook(() => useReceivedFeedback(), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.projects).toEqual([]);
  });

  it('devolve o erro quando a busca falha', async () => {
    const failure = new Error('Falhou');
    mockedGet.mockRejectedValue(failure);
    const { Wrapper } = createQueryWrapper();

    const { result } = renderHook(() => useReceivedFeedback(), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(result.current.error).toBe(failure));
    expect(result.current.projects).toEqual([]);
  });
});

describe('useUpdateFeedbackPublication', () => {
  it('publica o texto e atualiza as avaliações recebidas', async () => {
    mockedPatch.mockResolvedValue({ data: {} });
    const { queryClient, Wrapper } = createQueryWrapper();
    const invalidate = jest.spyOn(queryClient, 'invalidateQueries');

    const { result } = renderHook(() => useUpdateFeedbackPublication(), {
      wrapper: Wrapper,
    });
    await act(() => result.current.mutateAsync({ id: 'f1', published: true }));

    expect(mockedPatch).toHaveBeenCalledWith('/feedback/f1/publication', {
      published: true,
    });
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: queryKeys.feedback.received(),
    });
  });
});
