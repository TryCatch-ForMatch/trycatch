import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';
import { UserAdminForm } from '@/components/Dashboard/UserAdmin/UserAdminForm';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';

jest.mock('@/lib/axios/axiosTryCatch', () => ({
  apiTryCatch: { get: jest.fn(), post: jest.fn(), put: jest.fn() },
}));

jest.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: jest.fn() }),
}));

jest.mock('sonner', () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));

const mockedGet = apiTryCatch.get as jest.Mock;
const mockedPost = apiTryCatch.post as jest.Mock;
const mockedPut = apiTryCatch.put as jest.Mock;

const CREATED_ID = 'user-criado';
const AVATAR_URL = `https://res.cloudinary.com/demo/avatars/${CREATED_ID}.png`;

const imageFile = (type = 'image/png', size = 6) =>
  new File(['a'.repeat(size)], 'avatar', { type });

const avatarInput = () => screen.getByLabelText('Avatar') as HTMLInputElement;

const uploadCalls = () =>
  mockedPost.mock.calls.filter(([url]) => url === '/upload/avatar');

async function renderForm() {
  render(<UserAdminForm />);
  await waitFor(() => expect(mockedGet).toHaveBeenCalledWith('/skill'));
}

async function fillAndSubmit() {
  await userEvent.type(screen.getByLabelText('Nome'), 'Grace Hopper');
  await userEvent.type(screen.getByLabelText('Email'), 'grace@example.com');
  await userEvent.type(screen.getByLabelText('Senha'), 'segredo123');
  await userEvent.click(
    screen.getByRole('button', { name: 'Cadastrar Usuário' })
  );
}

describe('UserAdminForm — avatar na criação', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    URL.createObjectURL = jest.fn(() => 'blob:avatar-preview');
    URL.revokeObjectURL = jest.fn();
    mockedGet.mockResolvedValue({ data: [] });
    mockedPost.mockImplementation(async (url: string) =>
      url === '/user-admin'
        ? { data: { id: CREATED_ID } }
        : { data: { data: { url: AVATAR_URL } } }
    );
    mockedPut.mockResolvedValue({ data: {} });
  });

  it('cria o usuário, envia o avatar com o id dele e grava a URL', async () => {
    await renderForm();

    await userEvent.upload(avatarInput(), imageFile());
    expect(screen.getByAltText('Avatar Preview')).toHaveAttribute(
      'src',
      'blob:avatar-preview'
    );
    expect(mockedPost).not.toHaveBeenCalled();

    await fillAndSubmit();

    await waitFor(() => expect(mockedPut).toHaveBeenCalled());
    expect(mockedPost.mock.calls[0][0]).toBe('/user-admin');
    expect(uploadCalls()).toHaveLength(1);
    expect((uploadCalls()[0][1] as FormData).get('userId')).toBe(CREATED_ID);
    expect(mockedPut).toHaveBeenCalledWith(
      `/user-admin/${CREATED_ID}`,
      expect.objectContaining({
        name: 'Grace Hopper',
        email: 'grace@example.com',
        avatar: AVATAR_URL,
      })
    );
    expect(mockedPut.mock.calls[0][1]).not.toHaveProperty('password');
    expect(toast.success).toHaveBeenCalledWith('Usuário criado com sucesso!');
  });

  it('mantém o usuário criado e avisa quando o envio do avatar falha', async () => {
    mockedPost.mockImplementation(async (url: string) => {
      if (url === '/user-admin') return { data: { id: CREATED_ID } };
      throw new Error('falha no upload');
    });
    await renderForm();

    await userEvent.upload(avatarInput(), imageFile());
    await fillAndSubmit();

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        'Usuário criado, mas o avatar não foi enviado. Tente novamente pela edição.'
      )
    );
    expect(mockedPut).not.toHaveBeenCalled();
    expect(toast.success).not.toHaveBeenCalled();
  });

  it('cria o usuário sem enviar avatar quando nenhuma imagem foi escolhida', async () => {
    await renderForm();

    await fillAndSubmit();

    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith('Usuário criado com sucesso!')
    );
    expect(uploadCalls()).toHaveLength(0);
    expect(mockedPut).not.toHaveBeenCalled();
  });

  it('recusa formato não suportado antes de enviar', async () => {
    await renderForm();

    fireEvent.change(avatarInput(), {
      target: { files: [imageFile('image/gif')] },
    });

    expect(toast.error).toHaveBeenCalledWith(
      'Formato não suportado. Envie PNG, JPEG ou WebP.'
    );
    expect(screen.queryByAltText('Avatar Preview')).not.toBeInTheDocument();

    await fillAndSubmit();
    await waitFor(() => expect(toast.success).toHaveBeenCalled());
    expect(uploadCalls()).toHaveLength(0);
  });

  it('recusa imagem maior que 2 MB antes de enviar', async () => {
    await renderForm();

    fireEvent.change(avatarInput(), {
      target: { files: [imageFile('image/png', 2 * 1024 * 1024 + 1)] },
    });

    expect(toast.error).toHaveBeenCalledWith(
      'A imagem deve ter no máximo 2 MB.'
    );
    expect(screen.queryByAltText('Avatar Preview')).not.toBeInTheDocument();
  });
});
