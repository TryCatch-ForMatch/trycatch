import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';
import { UserAvailability } from '@/components/Dashboard/User/UserAvailability';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';

jest.mock('@/lib/axios/axiosTryCatch', () => ({
  apiTryCatch: { get: jest.fn(), post: jest.fn() },
}));

jest.mock('sonner', () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));

// O Switch do Radix mede o tamanho com ResizeObserver, que o jsdom não tem.
beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

const mockedGet = apiTryCatch.get as jest.Mock;
const mockedPost = apiTryCatch.post as jest.Mock;

function mockAvailability(
  availability: { weekday: number; startTime: string; endTime: string }[]
) {
  mockedGet.mockResolvedValue({
    data: { skills: [{ id: 'skill-1' }], availability },
  });
}

describe('UserAvailability', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedPost.mockResolvedValue({ data: { success: true } });
  });

  it('salva o horário alterado sem enviar skills e mostra o que foi gravado', async () => {
    mockAvailability([{ weekday: 1, startTime: '08:00', endTime: '12:00' }]);
    const user = userEvent.setup();

    render(<UserAvailability />);

    const inicio = await screen.findByLabelText('Início em Segunda');
    await waitFor(() => expect(inicio).toHaveValue('08:00'));

    await user.clear(inicio);
    await user.type(inicio, '09:30');

    // Depois de salvar, a tela busca de novo o que ficou gravado.
    mockAvailability([{ weekday: 1, startTime: '09:30', endTime: '12:00' }]);
    await user.click(screen.getByRole('button', { name: 'Salvar' }));

    await waitFor(() => expect(mockedPost).toHaveBeenCalledTimes(1));
    const [url, body] = mockedPost.mock.calls[0];
    expect(url).toBe('/user-availability');
    expect(body).toEqual({
      availabilities: [{ weekday: 1, startTime: '09:30', endTime: '12:00' }],
    });
    // `skills: []` apagaria todas as skills da pessoa na API.
    expect(body).not.toHaveProperty('skills');
    expect(toast.success).toHaveBeenCalled();
    await waitFor(() => expect(mockedGet).toHaveBeenCalledTimes(2));
    expect(screen.getByLabelText('Início em Segunda')).toHaveValue('09:30');
  });

  it('mostra o erro do dia sem horário e não envia', async () => {
    mockAvailability([]);
    const user = userEvent.setup();

    render(<UserAvailability />);

    const switches = await screen.findAllByRole('switch');
    // Segunda-feira (índice 1).
    await user.click(switches[1]);
    await user.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(
      await screen.findByText('Informe o horário de início em Segunda.')
    ).toBeInTheDocument();
    expect(mockedPost).not.toHaveBeenCalled();
  });

  it('pede ao menos um dia quando nenhum está marcado', async () => {
    mockAvailability([]);
    const user = userEvent.setup();

    render(<UserAvailability />);

    await screen.findAllByRole('switch');
    await user.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(
      await screen.findByText('Selecione pelo menos um dia com horário')
    ).toBeInTheDocument();
    expect(mockedPost).not.toHaveBeenCalled();
  });
});
