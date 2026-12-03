import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EditUserAdminForm } from '@/components/Dashboard/UserAdmin/EditUserAdminForm';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import { FullUser } from '@/types/interface/user';

jest.mock('@/lib/axios/axiosTryCatch', () => ({
  apiTryCatch: { post: jest.fn(), put: jest.fn() },
}));

jest.mock('sonner', () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));

const mockedPost = apiTryCatch.post as jest.Mock;

const editedUser = {
  id: 'user-editado',
  name: 'Grace Hopper',
  email: 'grace@example.com',
  role: 'USER',
} as FullUser;

describe('EditUserAdminForm — avatar', () => {
  it('envia o avatar com o id da pessoa editada', async () => {
    mockedPost.mockResolvedValue({
      data: { data: { url: 'https://res.cloudinary.com/demo/avatar.png' } },
    });

    render(
      <EditUserAdminForm
        user={editedUser}
        onSuccess={jest.fn()}
        onClose={jest.fn()}
      />
    );

    await userEvent.upload(
      screen.getByLabelText('Avatar'),
      new File(['avatar'], 'avatar.png', { type: 'image/png' })
    );

    await waitFor(() => expect(mockedPost).toHaveBeenCalled());
    const [url, formData] = mockedPost.mock.calls[0];
    expect(url).toBe('/upload/avatar');
    expect((formData as FormData).get('userId')).toBe('user-editado');
  });
});
