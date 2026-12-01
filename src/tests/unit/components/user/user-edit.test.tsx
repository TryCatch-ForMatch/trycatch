import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';
import { UserEdit } from '@/components/Dashboard/User/UserEdit';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';

jest.mock('@/lib/axios/axiosTryCatch', () => ({
  apiTryCatch: {
    post: jest.fn(),
    put: jest.fn(),
  },
}));

jest.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: jest.fn() }),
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

  it('mostra o preview local sem enviar a imagem ao selecionar', async () => {
    render(<UserEdit user={user} />);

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
    render(<UserEdit user={user} />);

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
    render(<UserEdit user={user} />);

    await userEvent.upload(avatarInput(), imageFile());
    await save();

    await waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(mockedPut).not.toHaveBeenCalled();
  });

  it('salva sem enviar imagem quando nenhuma foi escolhida', async () => {
    render(<UserEdit user={user} />);

    await save();

    await waitFor(() => expect(mockedPut).toHaveBeenCalled());
    expect(mockedPost).not.toHaveBeenCalled();
    expect(mockedPut).toHaveBeenCalledWith(
      '/user/user-1',
      expect.objectContaining({ avatar: user.avatar })
    );
  });

  it('recusa formato não suportado sem trocar o preview', () => {
    render(<UserEdit user={user} />);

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
    render(<UserEdit user={user} />);

    const bigFile = new File(['x'], 'grande.png', { type: 'image/png' });
    Object.defineProperty(bigFile, 'size', { value: 2 * 1024 * 1024 + 1 });
    fireEvent.change(avatarInput(), { target: { files: [bigFile] } });

    expect(toast.error).toHaveBeenCalledWith(
      'A imagem deve ter no máximo 2 MB.'
    );
    expect(URL.createObjectURL).not.toHaveBeenCalled();
  });
});
