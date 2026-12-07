import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';
import { ReportTeamMemberDialog } from '@/components/Dashboard/Feedback/ReportTeamMemberDialog';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import { createQueryWrapper } from '../../hooks/query-wrapper';

jest.mock('@/lib/axios/axiosTryCatch', () => ({
  apiTryCatch: { post: jest.fn() },
}));

jest.mock('sonner', () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));

const mockedPost = apiTryCatch.post as jest.Mock;

const teammate = {
  id: 'ana',
  name: 'Ana Souza',
  avatar: null,
  stacks: ['Front-end'],
};

async function openDialog() {
  const { Wrapper } = createQueryWrapper();
  render(<ReportTeamMemberDialog projectId="p1" teammate={teammate} />, {
    wrapper: Wrapper,
  });
  await userEvent.click(
    screen.getByRole('button', { name: 'Relatar um problema com esta pessoa' })
  );
  return screen.findByRole('dialog', { name: 'Relatar um problema com Ana' });
}

const reasonBox = () => screen.getByLabelText('O que aconteceu?');
const sendButton = () => screen.getByRole('button', { name: 'Enviar relato' });

beforeEach(() => {
  jest.clearAllMocks();
  mockedPost.mockResolvedValue({ data: {} });
});

describe('ReportTeamMemberDialog', () => {
  it('explica que a pessoa relatada não fica sabendo', async () => {
    const dialog = await openDialog();

    expect(dialog).toHaveTextContent('Ana não fica sabendo');
  });

  it('exige o motivo antes de enviar', async () => {
    await openDialog();

    await userEvent.type(reasonBox(), '   ');
    await userEvent.click(sendButton());

    expect(screen.getByText('Descreva o motivo.')).toBeInTheDocument();
    expect(reasonBox()).toHaveAttribute('aria-invalid', 'true');
    expect(mockedPost).not.toHaveBeenCalled();
  });

  it('envia o relato e fecha', async () => {
    await openDialog();

    await userEvent.type(reasonBox(), 'Faltou com respeito.');
    await userEvent.click(sendButton());

    await waitFor(() =>
      expect(mockedPost).toHaveBeenCalledWith('/feedback/report', {
        type: 'TEAM_MEMBER',
        projectId: 'p1',
        reportedUserId: 'ana',
        reason: 'Faltou com respeito.',
      })
    );
    expect(toast.success).toHaveBeenCalledWith(
      'Relato enviado. A administração vai analisar.'
    );
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    );
  });

  it('mantém o diálogo aberto e avisa quando o envio falha', async () => {
    mockedPost.mockRejectedValue(new Error('Falhou'));
    await openDialog();

    await userEvent.type(reasonBox(), 'Faltou com respeito.');
    await userEvent.click(sendButton());

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('Erro ao enviar o relato.')
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('limpa o motivo ao cancelar', async () => {
    await openDialog();

    await userEvent.type(reasonBox(), 'Rascunho');
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    await userEvent.click(
      screen.getByRole('button', {
        name: 'Relatar um problema com esta pessoa',
      })
    );

    expect(await screen.findByLabelText('O que aconteceu?')).toHaveValue('');
  });

  it('não fecha durante o envio, para a resposta não apagar um novo relato', async () => {
    let finishRequest: (value: unknown) => void = () => {};
    mockedPost.mockReturnValue(
      new Promise((resolve) => {
        finishRequest = resolve;
      })
    );
    await openDialog();

    await userEvent.type(reasonBox(), 'Faltou com respeito.');
    await userEvent.click(sendButton());

    const cancel = screen.getByRole('button', { name: 'Cancelar' });
    await waitFor(() => expect(cancel).toBeDisabled());
    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    finishRequest({ data: {} });
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    );
  });
});
