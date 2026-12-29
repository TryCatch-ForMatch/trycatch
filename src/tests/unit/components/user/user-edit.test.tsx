import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';
import { UserEdit } from '@/components/Dashboard/User/UserEdit';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import { queryKeys } from '@/hooks/api/query-keys';
import { createQueryWrapper } from '../../hooks/query-wrapper';

jest.mock('@/lib/axios/axiosTryCatch', () => ({
  apiTryCatch: {
    post: jest.fn(),
    put: jest.fn(),
  },
}));

jest.mock('sonner', () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));

const mockedPost = apiTryCatch.post as jest.Mock;
const mockedPut = apiTryCatch.put as jest.Mock;

const user = {
  id: 'user-1',
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  avatar: 'https://res.cloudinary.com/demo/image/upload/v1/avatars/user-1.png',
};

const NEW_AVATAR_URL =
  'https://res.cloudinary.com/demo/image/upload/v2/avatars/user-1.png';

const imageFile = () =>
  new File(['avatar'], 'avatar.png', { type: 'image/png' });

const avatarInput = () => screen.getByLabelText('Avatar') as HTMLInputElement;

function renderEdit() {
  const { queryClient, Wrapper } = createQueryWrapper();
  const invalidate = jest.spyOn(queryClient, 'invalidateQueries');
  render(<UserEdit user={user} />, { wrapper: Wrapper });
  return { invalidate };
}

const save = () =>
  userEvent.click(screen.getByRole('button', { name: /salvar alterações/i }));

describe('UserEdit — avatar', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    URL.createObjectURL = jest.fn(() => 'blob:avatar-preview');
    URL.revokeObjectURL = jest.fn();
    mockedPost.mockResolvedValue({ data: { data: { url: NEW_AVATAR_URL } } });
    mockedPut.mockResolvedValue({ data: {} });
  });

  it('sem foto, mostra as iniciais do nome (#1211)', () => {
    const { Wrapper } = createQueryWrapper();
    render(<UserEdit user={{ ...user, avatar: undefined }} />, {
      wrapper: Wrapper,
    });

    expect(
      screen.queryByRole('img', { name: 'Avatar Preview' })
    ).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: user.name })).toHaveTextContent(
      'AL'
    );
  });

  it('mostra o preview local sem enviar a imagem ao selecionar', async () => {
    renderEdit();

    await userEvent.upload(avatarInput(), imageFile());

    expect(screen.getByAltText('Avatar Preview')).toHaveAttribute(
      'src',
      'blob:avatar-preview'
    );
    expect(
      screen.getByText(/será enviada ao salvar as alterações/i)
    ).toBeInTheDocument();
    expect(mockedPost).not.toHaveBeenCalled();
  });

  it('envia a imagem ao salvar e grava o perfil com a nova URL', async () => {
    renderEdit();

    await userEvent.upload(avatarInput(), imageFile());
    await save();

    await waitFor(() => expect(mockedPut).toHaveBeenCalled());
    expect(mockedPost).toHaveBeenCalledWith(
      '/upload/avatar',
      expect.any(FormData)
    );
    expect(mockedPost.mock.invocationCallOrder[0]).toBeLessThan(
      mockedPut.mock.invocationCallOrder[0]
    );
    expect(mockedPut).toHaveBeenCalledWith(
      '/user/user-1',
      expect.objectContaining({ avatar: NEW_AVATAR_URL })
    );
  });

  it('não salva o perfil quando o envio da imagem falha', async () => {
    mockedPost.mockRejectedValue(new Error('Cloudinary fora do ar'));
    renderEdit();

    await userEvent.upload(avatarInput(), imageFile());
    await save();

    await waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(mockedPut).not.toHaveBeenCalled();
  });

  it('salva sem enviar imagem quando nenhuma foi escolhida', async () => {
    renderEdit();

    await save();

    await waitFor(() => expect(mockedPut).toHaveBeenCalled());
    expect(mockedPost).not.toHaveBeenCalled();
    expect(mockedPut).toHaveBeenCalledWith(
      '/user/user-1',
      expect.objectContaining({ avatar: user.avatar })
    );
  });

  it('recusa formato não suportado sem trocar o preview', () => {
    renderEdit();

    fireEvent.change(avatarInput(), {
      target: {
        files: [new File(['gif'], 'avatar.gif', { type: 'image/gif' })],
      },
    });

    expect(toast.error).toHaveBeenCalledWith(
      'Formato não suportado. Envie PNG, JPEG ou WebP.'
    );
    expect(URL.createObjectURL).not.toHaveBeenCalled();
  });

  it('recusa imagem acima de 2 MB', () => {
    renderEdit();

    const bigFile = new File(['x'], 'grande.png', { type: 'image/png' });
    Object.defineProperty(bigFile, 'size', { value: 2 * 1024 * 1024 + 1 });
    fireEvent.change(avatarInput(), { target: { files: [bigFile] } });

    expect(toast.error).toHaveBeenCalledWith(
      'A imagem deve ter no máximo 2 MB.'
    );
    expect(URL.createObjectURL).not.toHaveBeenCalled();
  });
});

describe('UserEdit — dados de quem está logado', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedPut.mockResolvedValue({ data: {} });
  });

  it('atualiza as telas que usam useMe depois de salvar', async () => {
    const { invalidate } = renderEdit();

    await save();

    await waitFor(() =>
      expect(invalidate).toHaveBeenCalledWith({
        queryKey: queryKeys.currentUser,
      })
    );
  });

  it('não atualiza quando o salvamento falha', async () => {
    mockedPut.mockRejectedValue(new Error('falhou'));
    const { invalidate } = renderEdit();

    await save();

    await waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(invalidate).not.toHaveBeenCalled();
  });
});

describe('UserEdit — dados atualizados do banco', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedPut.mockResolvedValue({ data: {} });
  });

  function renderWithRerender() {
    const { Wrapper } = createQueryWrapper();
    return render(<UserEdit user={user} />, { wrapper: Wrapper });
  }

  it('atualiza os campos não editados e mantém o que a pessoa digitou', async () => {
    const { rerender } = renderWithRerender();
    const textboxes = screen.getAllByRole('textbox');
    const nameInput = textboxes[0];
    const emailInput = textboxes[1];

    await userEvent.clear(emailInput);
    await userEvent.type(emailInput, 'user@example.com');
    rerender(
      <UserEdit
        user={{
          ...user,
          name: 'Ada King',
          email: 'ada.updated@example.com',
        }}
      />
    );

    await waitFor(() => expect(nameInput).toHaveValue('Ada King'));
    expect(emailInput).toHaveValue('user@example.com');
  });
});
