import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';
import { InviteForm, InviteList } from '@/components/Dashboard/Invite';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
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
