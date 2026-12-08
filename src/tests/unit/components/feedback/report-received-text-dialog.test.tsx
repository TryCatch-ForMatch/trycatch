import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';
import { ReportReceivedTextDialog } from '@/components/Dashboard/Feedback/ReportReceivedTextDialog';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import { createQueryWrapper } from '../../hooks/query-wrapper';

jest.mock('@/lib/axios/axiosTryCatch', () => ({
  apiTryCatch: { post: jest.fn() },
}));

jest.mock('sonner', () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));

const mockedPost = apiTryCatch.post as jest.Mock;

async function openDialog() {
  const { Wrapper } = createQueryWrapper();
  render(<ReportReceivedTextDialog feedbackId="f1" />, { wrapper: Wrapper });
  await userEvent.click(
    screen.getByRole('button', { name: 'Denunciar abuso ou desrespeito' })
  );
  return screen.findByRole('dialog', { name: 'Denunciar este texto' });
}

const reasonBox = () =>
  screen.getByLabelText('Por que este texto é abusivo ou desrespeitoso?');

beforeEach(() => {
  jest.clearAllMocks();
  mockedPost.mockResolvedValue({ data: {} });
});

describe('ReportReceivedTextDialog', () => {
  it('explica que quem escreveu não fica sabendo', async () => {
    const dialog = await openDialog();

    expect(dialog).toHaveTextContent('Quem escreveu não fica sabendo');
  });

  it('envia a denúncia do texto com o motivo', async () => {
    await openDialog();

    await userEvent.type(reasonBox(), 'Texto ofensivo.');
    await userEvent.click(
      screen.getByRole('button', { name: 'Enviar denúncia' })
    );

    await waitFor(() =>
      expect(mockedPost).toHaveBeenCalledWith('/feedback/report', {
        type: 'RECEIVED_TEXT',
        feedbackId: 'f1',
        reason: 'Texto ofensivo.',
      })
    );
    expect(toast.success).toHaveBeenCalledWith(
      'Denúncia enviada. A administração vai analisar.'
    );
  });

  it('avisa quando o envio falha', async () => {
    mockedPost.mockRejectedValue(new Error('Falhou'));
    await openDialog();

    await userEvent.type(reasonBox(), 'Texto ofensivo.');
    await userEvent.click(
      screen.getByRole('button', { name: 'Enviar denúncia' })
    );

    await waitFor(() => expect(toast.error).toHaveBeenCalled());
  });
});
