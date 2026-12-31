import { act, renderHook, waitFor } from '@testing-library/react';
import { AxiosError, AxiosHeaders } from 'axios';
import { toast } from 'sonner';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import { usePortfolioSettings } from '@/hooks/api/usePortfolioSettings';
import { portfolioKeys } from '@/hooks/api/portfolioKeys';
import { createQueryWrapper } from './query-wrapper';

jest.mock('@/lib/axios/axiosTryCatch', () => ({
  apiTryCatch: { get: jest.fn(), patch: jest.fn() },
}));

jest.mock('sonner', () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));

const mockedApi = apiTryCatch as unknown as {
  get: jest.Mock;
  patch: jest.Mock;
};

const apiPortfolio = {
  userName: 'maria',
  bio: 'Dev front-end',
  headline: 'Desenvolvedora Frontend',
  github: 'https://github.com/maria',
  linkedin: null,
  skills: [{ skill: { id: 's1' } }, { skill: { id: 's2' } }],
  portfolioPublic: true,
  showEmail: false,
  showGithub: true,
  showLinkedin: false,
  showProjects: true,
  showCertificates: false,
  showFeedback: false,
};

async function renderLoaded() {
  mockedApi.get.mockResolvedValue({ data: apiPortfolio });
  const { Wrapper } = createQueryWrapper();
  const { result } = renderHook(() => usePortfolioSettings(), {
    wrapper: Wrapper,
  });
  await waitFor(() => expect(result.current.isLoading).toBe(false));
  return { result };
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe('usePortfolioSettings', () => {
  it('preenche o formulário com os dados do portfólio', async () => {
    const { result } = await renderLoaded();

    expect(mockedApi.get).toHaveBeenCalledWith('/portfolio/me');
    expect(result.current.username).toBe('maria');
    expect(result.current.form.getValues()).toMatchObject({
      userName: 'maria',
      bio: 'Dev front-end',
      headline: 'Desenvolvedora Frontend',
      github: 'https://github.com/maria',
      linkedin: '',
      skills: ['s1', 's2'],
      portfolioPublic: true,
      showGithub: true,
    });
  });

  it('usa valores padrão quando o portfólio ainda não foi configurado', async () => {
    mockedApi.get.mockResolvedValue({ data: {} });
    const { Wrapper } = createQueryWrapper();
    const { result } = renderHook(() => usePortfolioSettings(), {
      wrapper: Wrapper,
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.username).toBeNull();
    expect(result.current.form.getValues()).toEqual({
      userName: '',
      bio: '',
      headline: '',
      github: '',
      linkedin: '',
      skills: [],
      portfolioPublic: false,
      showEmail: false,
      showGithub: false,
      showLinkedin: false,
      showProjects: false,
      showCertificates: false,
      showFeedback: false,
    });
  });

  it('salva as alterações e mostra o toast de sucesso', async () => {
    mockedApi.patch.mockResolvedValue({ data: {} });
    const { result } = await renderLoaded();
    const values = { ...result.current.form.getValues(), bio: 'Nova bio' };

    await act(() => result.current.onSubmit(values));

    const { userName, ...withoutUsername } = values;
    expect(userName).toBe('maria');
    expect(mockedApi.patch).toHaveBeenCalledWith(
      '/portfolio/me',
      withoutUsername
    );
    expect(toast.success).toHaveBeenCalledWith(
      'Alterações salvas com sucesso!'
    );
    expect(toast.error).not.toHaveBeenCalled();
    expect(result.current.form.getValues('bio')).toBe('Nova bio');
    expect(result.current.form.formState.isDirty).toBe(false);
  });

  it('mostra a mensagem da API no toast de erro quando o salvamento falha', async () => {
    mockedApi.patch.mockRejectedValue(
      new AxiosError('Request failed', 'ERR_BAD_REQUEST', undefined, null, {
        data: { message: 'URL do GitHub inválida.' },
        status: 400,
        statusText: 'Bad Request',
        headers: {},
        config: { headers: new AxiosHeaders() },
      })
    );
    const { result } = await renderLoaded();

    await act(() => result.current.onSubmit(result.current.form.getValues()));

    expect(toast.error).toHaveBeenCalledWith('URL do GitHub inválida.');
    expect(toast.success).not.toHaveBeenCalled();
  });

  it('envia o nome de usuário novo e atualiza o endereço (#618)', async () => {
    mockedApi.patch.mockResolvedValue({ data: {} });
    const { result } = await renderLoaded();
    const values = {
      ...result.current.form.getValues(),
      userName: 'maria-dev',
    };

    await act(() => result.current.onSubmit(values));

    expect(mockedApi.patch).toHaveBeenCalledWith('/portfolio/me', values);
    await waitFor(() => expect(result.current.username).toBe('maria-dev'));
    expect(result.current.form.getValues('userName')).toBe('maria-dev');
  });

  it('descarta uma busca que estava em andamento ao salvar o nome novo (#618)', async () => {
    mockedApi.patch.mockResolvedValue({ data: {} });
    const { result } = await renderLoaded();

    let resolveStaleFetch: (value: unknown) => void = () => {};
    mockedApi.get.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveStaleFetch = resolve;
      })
    );
    act(() => {
      void result.current.refetch();
    });
    await waitFor(() => expect(mockedApi.get).toHaveBeenCalledTimes(2));

    await act(() =>
      result.current.onSubmit({
        ...result.current.form.getValues(),
        userName: 'maria-dev',
      })
    );
    await act(async () => {
      resolveStaleFetch({ data: apiPortfolio });
    });

    expect(result.current.username).toBe('maria-dev');
    expect(result.current.form.getValues('userName')).toBe('maria-dev');
  });

  it('mostra no campo que o nome de usuário já está em uso (#618)', async () => {
    const message = 'Este nome de usuário já está em uso. Escolha outro.';
    mockedApi.patch.mockRejectedValue(
      new AxiosError('Request failed', 'ERR_BAD_REQUEST', undefined, null, {
        data: { message },
        status: 409,
        statusText: 'Conflict',
        headers: {},
        config: { headers: new AxiosHeaders() },
      })
    );
    const { result } = await renderLoaded();

    await act(() =>
      result.current.onSubmit({
        ...result.current.form.getValues(),
        userName: 'ana',
      })
    );

    expect(result.current.form.getFieldState('userName').error?.message).toBe(
      message
    );
    expect(toast.error).toHaveBeenCalledWith(message);
    expect(result.current.username).toBe('maria');
  });

  it('usa a mensagem padrão no toast de erro quando a API não informa o motivo', async () => {
    mockedApi.patch.mockRejectedValue(new Error('Network Error'));
    const { result } = await renderLoaded();

    await act(() => result.current.onSubmit(result.current.form.getValues()));

    expect(toast.error).toHaveBeenCalledWith(
      'Erro ao salvar. Tente novamente.'
    );
  });

  it('só a primeira busca vira erro; depois, uma falha mantém o formulário', async () => {
    mockedApi.get.mockRejectedValue(new Error('rede'));
    const { Wrapper } = createQueryWrapper();
    const { result: first } = renderHook(() => usePortfolioSettings(), {
      wrapper: Wrapper,
    });
    await waitFor(() => expect(first.current.isError).toBe(true));

    mockedApi.get.mockResolvedValue({ data: apiPortfolio });
    const { Wrapper: LoadedWrapper, queryClient } = createQueryWrapper();
    const { result } = renderHook(() => usePortfolioSettings(), {
      wrapper: LoadedWrapper,
    });
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    mockedApi.get.mockRejectedValue(new Error('rede'));
    await act(async () => {
      await queryClient
        .refetchQueries({ queryKey: portfolioKeys.settings() })
        .catch(() => {});
    });

    expect(result.current.isError).toBe(false);
    expect(result.current.form.getValues('userName')).toBe('maria');
  });
});
