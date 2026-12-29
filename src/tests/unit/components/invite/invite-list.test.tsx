import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, AxiosHeaders } from 'axios';
import { toast } from 'sonner';
import { InviteList } from '@/components/Dashboard/Invite';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import { queryKeys } from '@/hooks/api/query-keys';
import type { Invite } from '@/types/interface/invite';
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

const sentAt = '2026-12-21T12:00:00.000Z';

const bruno: Invite = {
  id: 'i2',
  email: 'bruno@example.com',
  code: 'code-bruno',
  used: false,
  role: 'MENTOR',
  sentAt,
};

const caio: Invite = {
  id: 'i3',
  email: 'caio@example.com',
  code: 'code-caio',
  used: true,
  role: 'USER',
  sentAt,
};

function renderList() {
  const { Wrapper, queryClient } = createQueryWrapper();
  render(<InviteList />, { wrapper: Wrapper });
  return { queryClient };
}

function apiError(message: string, status = 409) {
  return new AxiosError('Request failed', 'ERR_BAD_REQUEST', undefined, null, {
    data: { message },
    status,
    statusText: 'Error',
    headers: {},
    config: { headers: new AxiosHeaders() },
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  mockedApi.get.mockResolvedValue({ data: [ana] });
});

describe('<InviteList /> com o useInvites (#867)', () => {
  it('mostra os convites carregados', async () => {
    renderList();

    expect(await screen.findByText('ana@example.com')).toBeInTheDocument();
    expect(screen.getByText('Código: code-ana')).toBeInTheDocument();
  });

  it('mostra o estado vazio', async () => {
    mockedApi.get.mockResolvedValue({ data: [] });
    renderList();

    expect(
      await screen.findByText('Nenhum convite encontrado.')
    ).toBeInTheDocument();
  });

  it('mostra a mensagem da API quando a lista não carrega', async () => {
    mockedApi.get.mockRejectedValue(apiError('Apenas administradores.', 403));
    renderList();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Apenas administradores.'
    );
    expect(
      screen.queryByText('Nenhum convite encontrado.')
    ).not.toBeInTheDocument();
  });

  it('salva a edição e mostra o e-mail novo sem recarregar', async () => {
    const user = userEvent.setup();
    mockedApi.patch.mockResolvedValue({
      data: { ...ana, email: 'ana.souza@example.com' },
    });
    renderList();

    await user.click(await screen.findByRole('button', { name: 'Editar' }));
    const email = screen.getByLabelText('Email');
    await user.clear(email);
    await user.type(email, 'ana.souza@example.com');
    await user.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(
      await screen.findByText('ana.souza@example.com')
    ).toBeInTheDocument();
    expect(mockedApi.patch).toHaveBeenCalledWith('/invite/i1', {
      email: 'ana.souza@example.com',
      role: 'USER',
    });
    expect(toast.success).toHaveBeenCalledWith(
      'Convite atualizado com sucesso!'
    );
  });

  it('mantém a edição aberta e mostra a mensagem da API quando falha', async () => {
    const user = userEvent.setup();
    mockedApi.patch.mockRejectedValue(
      apiError('Já existe um convite ou usuário com este email.')
    );
    renderList();

    await user.click(await screen.findByRole('button', { name: 'Editar' }));
    await user.click(screen.getByRole('button', { name: 'Salvar' }));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        'Já existe um convite ou usuário com este email.'
      )
    );
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
  });

  it('exclui depois de confirmar e tira o convite da lista', async () => {
    const user = userEvent.setup();
    mockedApi.delete.mockResolvedValue({ data: {} });
    renderList();

    await user.click(await screen.findByRole('button', { name: 'Deletar' }));
    const dialog = screen.getByRole('alertdialog');
    await user.click(within(dialog).getByRole('button', { name: 'Confirmar' }));

    await waitFor(() =>
      expect(screen.queryByText('ana@example.com')).not.toBeInTheDocument()
    );
    expect(mockedApi.delete).toHaveBeenCalledWith('/invite/i1');
    expect(toast.success).toHaveBeenCalledWith('Convite deletado com sucesso!');
  });
});

describe('<InviteList /> envio do convite (#1179)', () => {
  beforeEach(() => {
    mockedApi.get.mockResolvedValue({ data: [ana, bruno, caio] });
  });

  it('mostra se cada convite foi enviado', async () => {
    renderList();

    expect(await screen.findByText('Não enviado')).toBeInTheDocument();
    expect(
      screen.getAllByText(`Enviado em ${formatDateTime(sentAt)}`)
    ).toHaveLength(2);
  });

  it('não oferece envio para convite usado', async () => {
    renderList();

    await screen.findByText('caio@example.com');
    expect(
      screen.queryByRole('button', { name: /convite para caio@example.com/ })
    ).not.toBeInTheDocument();
  });

  it('envia sem confirmação o convite nunca enviado e mostra a data', async () => {
    const user = userEvent.setup();
    const newSentAt = '2026-12-23T15:30:00.000Z';
    mockedApi.post.mockResolvedValue({
      data: { data: { id: 'i1', sentAt: newSentAt } },
    });
    renderList();

    await user.click(
      await screen.findByRole('button', {
        name: 'Enviar convite para ana@example.com',
      })
    );

    expect(
      await screen.findByText(`Enviado em ${formatDateTime(newSentAt)}`)
    ).toBeInTheDocument();
    expect(mockedApi.post).toHaveBeenCalledWith('/invite/i1/send');
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(toast.success).toHaveBeenCalledWith('Convite enviado por e-mail!');
    expect(
      screen.getByRole('button', {
        name: 'Reenviar convite para ana@example.com',
      })
    ).toBeInTheDocument();
  });

  it('pede confirmação antes de reenviar', async () => {
    const user = userEvent.setup();
    mockedApi.post.mockResolvedValue({
      data: { data: { id: 'i2', sentAt: '2026-12-23T15:30:00.000Z' } },
    });
    renderList();

    await user.click(
      await screen.findByRole('button', {
        name: 'Reenviar convite para bruno@example.com',
      })
    );
    const dialog = screen.getByRole('alertdialog');
    expect(dialog).toHaveTextContent(
      `O convite já foi enviado em ${formatDateTime(sentAt)}. Enviar de novo?`
    );
    expect(mockedApi.post).not.toHaveBeenCalled();

    await user.click(
      within(dialog).getByRole('button', { name: 'Enviar de novo' })
    );

    await waitFor(() =>
      expect(mockedApi.post).toHaveBeenCalledWith('/invite/i2/send')
    );
  });

  it('acompanha a lista enquanto a confirmação está aberta', async () => {
    const user = userEvent.setup();
    const newSentAt = '2026-12-23T15:30:00.000Z';
    const { queryClient } = renderList();
    await user.click(
      await screen.findByRole('button', {
        name: 'Reenviar convite para bruno@example.com',
      })
    );

    act(() => {
      queryClient.setQueryData(queryKeys.invites, [
        ana,
        { ...bruno, sentAt: newSentAt },
      ]);
    });
    await waitFor(() =>
      expect(screen.getByRole('alertdialog')).toHaveTextContent(
        `O convite já foi enviado em ${formatDateTime(newSentAt)}.`
      )
    );

    act(() => {
      queryClient.setQueryData(queryKeys.invites, [
        ana,
        { ...bruno, used: true },
      ]);
    });
    await waitFor(() =>
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    );
    expect(mockedApi.post).not.toHaveBeenCalled();
  });

  it('não reenvia quando a confirmação é cancelada', async () => {
    const user = userEvent.setup();
    renderList();

    await user.click(
      await screen.findByRole('button', {
        name: 'Reenviar convite para bruno@example.com',
      })
    );
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(mockedApi.post).not.toHaveBeenCalled();
  });

  it('desabilita o botão durante o envio', async () => {
    const user = userEvent.setup();
    mockedApi.post.mockReturnValue(new Promise(() => {}));
    renderList();

    await user.click(
      await screen.findByRole('button', {
        name: 'Enviar convite para ana@example.com',
      })
    );

    expect(
      await screen.findByRole('button', {
        name: 'Enviando... convite para ana@example.com',
      })
    ).toBeDisabled();
  });

  it('mostra a mensagem da API quando o e-mail não sai', async () => {
    const user = userEvent.setup();
    const message =
      'Não foi possível enviar o e-mail agora. O convite continua criado; tente enviar de novo em alguns minutos.';
    mockedApi.post.mockRejectedValue(apiError(message, 502));
    renderList();

    await user.click(
      await screen.findByRole('button', {
        name: 'Enviar convite para ana@example.com',
      })
    );

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(message));
    expect(screen.getByText('Não enviado')).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: 'Enviar convite para ana@example.com',
      })
    ).toBeEnabled();
  });
});
