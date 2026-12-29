import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';
import { InviteForm, InviteList } from '@/components/Dashboard/Invite';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import { AxiosError, AxiosHeaders } from 'axios';
import { formatDateTime } from '@/lib/format-date-time';
import { createQueryWrapper } from '../../hooks/query-wrapper';

jest.mock('@/lib/axios/axiosTryCatch', () => ({
  apiTryCatch: {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  },
}));

jest.mock('sonner', () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));

const mockedApi = apiTryCatch as unknown as {
  get: jest.Mock;
  post: jest.Mock;
};

const caio = {
  id: 'i3',
  email: 'caio@example.com',
  code: 'code-caio',
  used: false,
  role: 'USER',
  sentAt: null,
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe('<InviteForm /> com o useInvites (#867)', () => {
  it('cria o convite, mostra o código e atualiza a lista', async () => {
    const user = userEvent.setup();
    mockedApi.get.mockResolvedValueOnce({ data: [] });
    mockedApi.get.mockResolvedValue({ data: [caio] });
    mockedApi.post.mockResolvedValue({
      data: {
        data: { id: caio.id, email: caio.email, code: caio.code, role: 'USER' },
      },
    });
    const { Wrapper } = createQueryWrapper();
    render(
      <>
        <InviteForm />
        <InviteList />
      </>,
      { wrapper: Wrapper }
    );
    expect(
      await screen.findByText('Nenhum convite encontrado.')
    ).toBeInTheDocument();

    await user.type(
      screen.getByLabelText('E-mail do convidado'),
      'caio@example.com'
    );
    await user.click(screen.getByRole('button', { name: 'Criar Convite' }));

    expect(await screen.findByText('code-caio')).toBeInTheDocument();
    expect(await screen.findByText('Código: code-caio')).toBeInTheDocument();
    expect(mockedApi.post).toHaveBeenCalledWith('/invite', {
      email: 'caio@example.com',
      role: 'USER',
    });
    expect(toast.success).toHaveBeenCalledWith('Código de convite gerado!');
    expect(screen.getByLabelText('E-mail do convidado')).toHaveValue('');
  });

  it('mostra o código sem esperar a lista carregar de novo', async () => {
    const user = userEvent.setup();
    mockedApi.get.mockResolvedValueOnce({ data: [] });
    mockedApi.get.mockReturnValue(new Promise(() => {}));
    mockedApi.post.mockResolvedValue({
      data: { data: { email: caio.email, code: caio.code, role: 'USER' } },
    });
    const { Wrapper } = createQueryWrapper();
    render(
      <>
        <InviteForm />
        <InviteList />
      </>,
      { wrapper: Wrapper }
    );
    await screen.findByText('Nenhum convite encontrado.');

    await user.type(
      screen.getByLabelText('E-mail do convidado'),
      'caio@example.com'
    );
    await user.click(screen.getByRole('button', { name: 'Criar Convite' }));

    expect(await screen.findByText('code-caio')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Criar Convite' })).toBeEnabled();
    expect(mockedApi.get).toHaveBeenCalledTimes(2);
  });

  it('mostra o erro e mantém o que foi digitado quando a criação falha', async () => {
    const user = userEvent.setup();
    jest.spyOn(console, 'error').mockImplementation(() => {});
    mockedApi.get.mockResolvedValue({ data: [] });
    mockedApi.post.mockRejectedValue(new Error('Network Error'));
    const { Wrapper } = createQueryWrapper();
    render(<InviteForm />, { wrapper: Wrapper });

    await user.type(
      screen.getByLabelText('E-mail do convidado'),
      'caio@example.com'
    );
    await user.click(screen.getByRole('button', { name: 'Criar Convite' }));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        'Erro na requisição. Tente novamente.'
      )
    );
    expect(screen.getByLabelText('E-mail do convidado')).toHaveValue(
      'caio@example.com'
    );
    expect(mockedApi.get).not.toHaveBeenCalled();
  });

  it('desabilita o botão enquanto cria', async () => {
    const user = userEvent.setup();
    mockedApi.get.mockResolvedValue({ data: [] });
    mockedApi.post.mockReturnValue(new Promise(() => {}));
    const { Wrapper } = createQueryWrapper();
    render(<InviteForm />, { wrapper: Wrapper });

    await user.type(
      screen.getByLabelText('E-mail do convidado'),
      'caio@example.com'
    );
    await user.click(screen.getByRole('button', { name: 'Criar Convite' }));

    expect(
      await screen.findByRole('button', { name: 'Enviando...' })
    ).toBeDisabled();
  });
});

describe('<InviteForm /> envio do convite (#1179)', () => {
  async function createInvite() {
    const user = userEvent.setup();
    mockedApi.get.mockResolvedValue({ data: [caio] });
    mockedApi.post.mockResolvedValueOnce({
      data: {
        data: { id: caio.id, email: caio.email, code: caio.code, role: 'USER' },
      },
    });
    const { Wrapper } = createQueryWrapper();
    render(<InviteForm />, { wrapper: Wrapper });

    await user.type(
      screen.getByLabelText('E-mail do convidado'),
      'caio@example.com'
    );
    await user.click(screen.getByRole('button', { name: 'Criar Convite' }));
    await screen.findByText('code-caio');
    return user;
  }

  it('não mostra o botão de envio antes de criar o código', () => {
    const { Wrapper } = createQueryWrapper();
    render(<InviteForm />, { wrapper: Wrapper });

    expect(
      screen.queryByRole('button', { name: 'Enviar convite por e-mail' })
    ).not.toBeInTheDocument();
  });

  it('envia o convite criado e mostra a data, mantendo o Copiar', async () => {
    const sentAt = '2026-12-23T15:30:00.000Z';
    const user = await createInvite();
    mockedApi.post.mockResolvedValueOnce({
      data: { data: { id: caio.id, sentAt } },
    });

    expect(screen.getByRole('button', { name: 'Copiar' })).toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: 'Enviar convite por e-mail' })
    );

    expect(
      await screen.findByText(
        `Convite enviado por e-mail em ${formatDateTime(sentAt)}.`
      )
    ).toBeInTheDocument();
    expect(mockedApi.post).toHaveBeenLastCalledWith('/invite/i3/send');
    expect(toast.success).toHaveBeenCalledWith('Convite enviado por e-mail!');
    expect(screen.getByRole('button', { name: 'Copiar' })).toBeInTheDocument();
  });

  it('não marca como enviado o convite criado enquanto outro era enviado', async () => {
    const user = await createInvite();
    let finishSend: (value: unknown) => void = () => {};
    mockedApi.post.mockReturnValueOnce(
      new Promise((resolve) => {
        finishSend = resolve;
      })
    );
    await user.click(
      screen.getByRole('button', { name: 'Enviar convite por e-mail' })
    );

    mockedApi.post.mockResolvedValueOnce({
      data: {
        data: {
          id: 'i4',
          email: 'duda@example.com',
          code: 'code-duda',
          role: 'USER',
        },
      },
    });
    await user.type(
      screen.getByLabelText('E-mail do convidado'),
      'duda@example.com'
    );
    await user.click(screen.getByRole('button', { name: 'Criar Convite' }));
    await screen.findByText('code-duda');

    finishSend({
      data: { data: { id: caio.id, sentAt: '2026-12-23T15:30:00.000Z' } },
    });

    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith('Convite enviado por e-mail!')
    );
    expect(
      screen.getByRole('button', { name: 'Enviar convite por e-mail' })
    ).toBeEnabled();
    expect(
      screen.queryByText(/Convite enviado por e-mail em/)
    ).not.toBeInTheDocument();
  });

  it('copia o código e avisa', async () => {
    const user = await createInvite();

    await user.click(screen.getByRole('button', { name: 'Copiar' }));

    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith('Código copiado!')
    );
    expect(await navigator.clipboard.readText()).toBe('code-caio');
  });

  it('não diz que copiou quando o navegador recusa a cópia', async () => {
    const user = await createInvite();
    jest
      .spyOn(navigator.clipboard, 'writeText')
      .mockRejectedValueOnce(new Error('NotAllowedError'));

    await user.click(screen.getByRole('button', { name: 'Copiar' }));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        'Não foi possível copiar o código.'
      )
    );
    expect(toast.success).not.toHaveBeenCalledWith('Código copiado!');
  });

  it('desabilita o botão durante o envio', async () => {
    const user = await createInvite();
    mockedApi.post.mockReturnValueOnce(new Promise(() => {}));

    await user.click(
      screen.getByRole('button', { name: 'Enviar convite por e-mail' })
    );

    expect(
      await screen.findByRole('button', { name: 'Enviando e-mail...' })
    ).toBeDisabled();
  });

  it('mostra a mensagem da API e deixa tentar de novo quando o e-mail não sai', async () => {
    const message =
      'Não foi possível enviar o e-mail agora. O convite continua criado; tente enviar de novo em alguns minutos.';
    const user = await createInvite();
    mockedApi.post.mockRejectedValueOnce(
      new AxiosError('Request failed', 'ERR_BAD_GATEWAY', undefined, null, {
        data: { message },
        status: 502,
        statusText: 'Bad Gateway',
        headers: {},
        config: { headers: new AxiosHeaders() },
      })
    );

    await user.click(
      screen.getByRole('button', { name: 'Enviar convite por e-mail' })
    );

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(message));
    expect(
      screen.getByRole('button', { name: 'Enviar convite por e-mail' })
    ).toBeEnabled();
  });
});
