import { act, renderHook, waitFor } from '@testing-library/react';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import { queryKeys } from '@/hooks/api/query-keys';
import { useSkills } from '@/hooks/api/useSkills';
import { createQueryWrapper } from './query-wrapper';
import type { ISkillsProps } from '@/types/interface/ISkills';

jest.mock('@/lib/axios/axiosTryCatch', () => ({
  apiTryCatch: {
    get: jest.fn(),
    post: jest.fn(),
  },
}));

const mockedGet = apiTryCatch.get as jest.Mock;
const mockedPost = apiTryCatch.post as jest.Mock;

const skills: ISkillsProps[] = [
  { id: 'skill-1', name: 'React', iconUrl: null },
  { id: 'skill-2', name: 'TypeScript', iconUrl: null },
];

const user = {
  id: 'user-1',
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  skills: [
    {
      skill: {
        id: 'skill-1',
        name: 'React',
      },
    },
  ],
};

function renderSkills() {
  const { queryClient, Wrapper } = createQueryWrapper();

  const { result } = renderHook(() => useSkills(), {
    wrapper: Wrapper,
  });

  return { result, queryClient };
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe('useSkills', () => {
  it('busca todas as skills disponíveis', async () => {
    mockedGet.mockImplementation((url: string) => {
      if (url === '/skill') {
        return Promise.resolve({ data: skills });
      }

      if (url === '/user/me') {
        return Promise.resolve({ data: user });
      }

      return Promise.reject(new Error('Rota não encontrada'));
    });

    const { result } = renderSkills();

    expect(result.current.loadingSkills).toBe(true);

    await waitFor(() => {
      expect(result.current.loadingSkills).toBe(false);
    });

    expect(mockedGet).toHaveBeenCalledWith('/skill');
    expect(result.current.allSkills).toEqual(skills);
  });

  it('reutiliza os dados do usuário através do useMe', async () => {
    mockedGet.mockImplementation((url: string) => {
      if (url === '/skill') {
        return Promise.resolve({ data: skills });
      }

      if (url === '/user/me') {
        return Promise.resolve({ data: user });
      }

      return Promise.reject(new Error('Rota não encontrada'));
    });

    const { result, queryClient } = renderSkills();

    await waitFor(() => {
      expect(result.current.loadingSkills).toBe(false);
    });

    expect(mockedGet).toHaveBeenCalledWith('/user/me');

    expect(
      mockedGet.mock.calls.filter(([url]) => url === '/user/me')
    ).toHaveLength(1);

    expect(result.current.allUserSkills).toEqual(user.skills);

    expect(queryClient.getQueryData(queryKeys.currentUser)).toEqual(user);
  });

  it('guarda as skills disponíveis no cache', async () => {
    mockedGet.mockImplementation((url: string) => {
      if (url === '/skill') {
        return Promise.resolve({ data: skills });
      }

      if (url === '/user/me') {
        return Promise.resolve({ data: user });
      }

      return Promise.reject(new Error('Rota não encontrada'));
    });

    const { result, queryClient } = renderSkills();

    await waitFor(() => {
      expect(result.current.loadingSkills).toBe(false);
    });

    expect(queryClient.getQueryData(queryKeys.skills)).toEqual(skills);
  });

  it('cadastra uma skill e atualiza o cache antes do refetch', async () => {
    let resolveRefetch!: (value: { data: ISkillsProps[] }) => void;
    let skillRequests = 0;

    const refetchPromise = new Promise<{ data: ISkillsProps[] }>((resolve) => {
      resolveRefetch = resolve;
    });

    mockedGet.mockImplementation((url: string) => {
      if (url === '/user/me') {
        return Promise.resolve({ data: user });
      }

      if (url === '/skill') {
        skillRequests += 1;

        if (skillRequests === 1) {
          return Promise.resolve({ data: skills });
        }

        return refetchPromise;
      }

      return Promise.reject(new Error('Rota não encontrada'));
    });

    const newSkill: ISkillsProps = {
      id: 'skill-3',
      name: 'Node.js',
      iconUrl: null,
    };

    mockedPost.mockResolvedValue({
      data: {
        success: true,
        message: 'Skill cadastrada',
        data: newSkill,
      },
    });

    const { result, queryClient } = renderSkills();

    await waitFor(() => {
      expect(result.current.loadingSkills).toBe(false);
    });

    let mutationPromise!: Promise<ISkillsProps>;

    act(() => {
      mutationPromise = result.current.registerSkills({
        name: 'Node.js',
      });
    });

    await waitFor(() => {
      expect(
        queryClient.getQueryData<ISkillsProps[]>(queryKeys.skills)
      ).toEqual([...skills, newSkill]);
    });

    expect(mockedPost).toHaveBeenCalledWith('/skill', {
      name: 'Node.js',
    });

    expect(skillRequests).toBe(2);

    await act(async () => {
      resolveRefetch({
        data: [...skills, newSkill],
      });

      await mutationPromise;
    });

    expect(queryClient.getQueryData(queryKeys.skills)).toEqual([
      ...skills,
      newSkill,
    ]);
  });

  it('retorna erro quando a busca de skills falha', async () => {
    const failure = new Error('Falha ao buscar skills');

    mockedGet.mockImplementation((url: string) => {
      if (url === '/skill') {
        return Promise.reject(failure);
      }

      if (url === '/user/me') {
        return Promise.resolve({ data: user });
      }

      return Promise.reject(new Error('Rota não encontrada'));
    });

    const { result } = renderSkills();

    await waitFor(() => {
      expect(result.current.error).toBe(failure);
    });

    expect(result.current.allSkills).toEqual([]);
  });

  it('retorna erro quando a busca do usuário falha', async () => {
    const failure = new Error('Falha ao buscar usuário');

    mockedGet.mockImplementation((url: string) => {
      if (url === '/skill') {
        return Promise.resolve({ data: skills });
      }

      if (url === '/user/me') {
        return Promise.reject(failure);
      }

      return Promise.reject(new Error('Rota não encontrada'));
    });

    const { result } = renderSkills();

    await waitFor(() => {
      expect(result.current.error).toBe(failure);
    });

    expect(result.current.allUserSkills).toEqual([]);
  });

  it('retorna erro quando o cadastro de uma skill falha', async () => {
    const failure = new Error('Falha ao cadastrar skill');

    mockedGet.mockImplementation((url: string) => {
      if (url === '/skill') {
        return Promise.resolve({ data: skills });
      }

      if (url === '/user/me') {
        return Promise.resolve({ data: user });
      }

      return Promise.reject(new Error('Rota não encontrada'));
    });

    mockedPost.mockRejectedValue(failure);

    const { result } = renderSkills();

    await waitFor(() => {
      expect(result.current.loadingSkills).toBe(false);
    });

    await act(async () => {
      await expect(
        result.current.registerSkills({ name: 'Node.js' })
      ).rejects.toBe(failure);
    });

    await waitFor(() => {
      expect(result.current.error).toBe(failure);
    });
  });
});
