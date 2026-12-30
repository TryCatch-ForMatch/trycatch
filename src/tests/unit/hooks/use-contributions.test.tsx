import { act, renderHook, waitFor } from '@testing-library/react';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import { useContributions } from '@/hooks/api/useContributions';
import { portfolioKeys } from '@/hooks/api/portfolioKeys';
import type { PortfolioSettings } from '@/hooks/api/usePortfolioSettings';
import { createQueryWrapper } from './query-wrapper';

jest.mock('@/lib/axios/axiosTryCatch', () => ({
  apiTryCatch: { get: jest.fn(), put: jest.fn(), delete: jest.fn() },
}));

const mockedApi = apiTryCatch as unknown as {
  get: jest.Mock;
  put: jest.Mock;
  delete: jest.Mock;
};

const contributions = [
  {
    projectId: 'p1',
    projectName: 'Agenda Solidária',
    status: 'CONCLUIDO',
    availableSkills: [{ id: 'react', name: 'React' }],
    text: 'Fiz o login.',
    skillIds: ['react'],
    updatedAt: '2026-12-22T10:00:00.000Z',
  },
  {
    projectId: 'p2',
    projectName: 'Horta Comunitária',
    status: 'EM_ANDAMENTO',
    availableSkills: [],
    text: null,
    skillIds: [],
    updatedAt: null,
  },
];

async function renderLoaded() {
  mockedApi.get.mockResolvedValue({
    data: { userName: 'maria', bio: 'Dev', contributions },
  });
  const { Wrapper, queryClient } = createQueryWrapper();
  const { result } = renderHook(() => useContributions(), {
    wrapper: Wrapper,
  });
  await waitFor(() => expect(result.current.isLoading).toBe(false));
  return { result, queryClient };
}

const cached = (
  queryClient: ReturnType<typeof createQueryWrapper>['queryClient']
) => queryClient.getQueryData<PortfolioSettings>(portfolioKeys.settings());

beforeEach(() => jest.clearAllMocks());

describe('useContributions (#1194)', () => {
  it('lê os projetos da mesma resposta de /portfolio/me', async () => {
    const { result } = await renderLoaded();

    expect(mockedApi.get).toHaveBeenCalledTimes(1);
    expect(mockedApi.get).toHaveBeenCalledWith('/portfolio/me');
    expect(result.current.projects).toEqual(contributions);
  });

  it('sem contribuições na resposta, devolve lista vazia', async () => {
    mockedApi.get.mockResolvedValue({ data: {} });
    const { Wrapper } = createQueryWrapper();
    const { result } = renderHook(() => useContributions(), {
      wrapper: Wrapper,
    });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.projects).toEqual([]);
  });

  it('salva e atualiza só o projeto no cache, sem mexer no formulário', async () => {
    const { result, queryClient } = await renderLoaded();
    const valuesBefore = cached(queryClient)!.values;
    mockedApi.put.mockResolvedValue({
      data: {
        message: 'Contribuição salva.',
        data: {
          projectId: 'p1',
          text: 'Fiz o cadastro.',
          skillIds: [],
          updatedAt: '2026-12-29T10:00:00.000Z',
        },
      },
    });

    let response: unknown;
    await act(async () => {
      response = await result.current.saveContribution('p1', {
        text: 'Fiz o cadastro.',
        skillIds: [],
      });
    });

    expect(mockedApi.put).toHaveBeenCalledWith(
      '/portfolio/me/contributions/p1',
      { text: 'Fiz o cadastro.', skillIds: [] }
    );
    expect(response).toMatchObject({ message: 'Contribuição salva.' });
    const settings = cached(queryClient)!;
    expect(settings.values).toBe(valuesBefore);
    expect(settings.contributions[0]).toMatchObject({
      text: 'Fiz o cadastro.',
      skillIds: [],
      updatedAt: '2026-12-29T10:00:00.000Z',
    });
    expect(settings.contributions[1]).toEqual(contributions[1]);
  });

  it('salvar sem texto e sem skills deixa o projeto sem contribuição', async () => {
    const { result, queryClient } = await renderLoaded();
    mockedApi.put.mockResolvedValue({
      data: { message: 'Contribuição apagada.', data: null },
    });

    await act(async () => {
      await result.current.saveContribution('p1', { text: null, skillIds: [] });
    });

    expect(cached(queryClient)!.contributions[0]).toMatchObject({
      text: null,
      skillIds: [],
      updatedAt: null,
    });
  });

  it('apaga e limpa o projeto no cache', async () => {
    const { result, queryClient } = await renderLoaded();
    mockedApi.delete.mockResolvedValue({
      data: { message: 'Contribuição apagada.', data: null },
    });

    await act(async () => {
      await result.current.deleteContribution('p1');
    });

    expect(mockedApi.delete).toHaveBeenCalledWith(
      '/portfolio/me/contributions/p1'
    );
    expect(cached(queryClient)!.contributions[0]).toMatchObject({
      text: null,
      skillIds: [],
      updatedAt: null,
    });
  });

  it('cancela a busca pendente antes de gravar no cache', async () => {
    const { result, queryClient } = await renderLoaded();
    const cancel = jest.spyOn(queryClient, 'cancelQueries');
    mockedApi.delete.mockResolvedValue({ data: { data: null } });

    await act(async () => {
      await result.current.deleteContribution('p1');
    });

    expect(cancel).toHaveBeenCalledWith({
      queryKey: portfolioKeys.settings(),
    });
  });

  it('com os projetos já carregados, uma falha na nova busca não vira erro', async () => {
    const { result, queryClient } = await renderLoaded();
    mockedApi.get.mockRejectedValue(new Error('rede'));

    await act(async () => {
      await queryClient
        .refetchQueries({ queryKey: portfolioKeys.settings() })
        .catch(() => {});
    });

    expect(result.current.isError).toBe(false);
    expect(result.current.projects).toEqual(contributions);
  });
});
