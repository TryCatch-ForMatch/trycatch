import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, AxiosHeaders } from 'axios';
import { toast } from 'sonner';
import { InviteList } from '@/components/Dashboard/Invite';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import type { Invite } from '@/types/interface/invite';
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

function renderList() {
  const { Wrapper } = createQueryWrapper();
  return render(<InviteList />, { wrapper: Wrapper });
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
