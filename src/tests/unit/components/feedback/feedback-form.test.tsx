import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';
import { FeedbackForm } from '@/components/Dashboard/Feedback/FeedbackForm';
import { FEEDBACK_NOTICES } from '@/constants/feedback';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import { createQueryWrapper } from '../../hooks/query-wrapper';

jest.mock('@/lib/axios/axiosTryCatch', () => ({
  apiTryCatch: { post: jest.fn() },
}));

jest.mock('sonner', () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));

const mockedPost = apiTryCatch.post as jest.Mock;

// O Switch do Radix mede o próprio tamanho, e o jsdom não tem ResizeObserver.
beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

const teammate = {
  id: 'ana',
  name: 'Ana Souza',
  avatar: null,
  stacks: ['Front-end'],
};

function renderForm(onSent = jest.fn()) {
  const { Wrapper } = createQueryWrapper();
  render(<FeedbackForm projectId="p1" teammate={teammate} onSent={onSent} />, {
    wrapper: Wrapper,
  });
  return { onSent };
}

const behavior = (name: RegExp) => screen.getByRole('button', { name });
const publicationSwitch = () => screen.getByRole('switch');
const commentBox = () => screen.getByLabelText('Feedback para Ana (opcional)');

async function submitAndConfirm() {
  await userEvent.click(
    screen.getByRole('button', { name: 'Enviar avaliação' })
  );
  await userEvent.click(await screen.findByRole('button', { name: 'Enviar' }));
}

beforeEach(() => {
  jest.clearAllMocks();
  mockedPost.mockResolvedValue({ data: {} });
});

describe('FeedbackForm', () => {
  it('mostra os 7 comportamentos com o que cada um significa', () => {
    renderForm();

    expect(screen.getAllByRole('button', { pressed: false })).toHaveLength(7);
    expect(behavior(/Avisa antes de travar/)).toHaveTextContent(
      'Comunicou bloqueio ou atraso com antecedência útil'
    );
  });

  it('permite escolher até 3 comportamentos e desmarcar', async () => {
    renderForm();

    await userEvent.click(behavior(/Avisa antes de travar/));
    await userEvent.click(behavior(/Entrega o que assume/));
    await userEvent.click(behavior(/Ajuda a equipe a avançar/));

    expect(behavior(/Avisa antes de travar/)).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(behavior(/Pergunta antes de decidir/)).toBeDisabled();

    await userEvent.click(behavior(/Avisa antes de travar/));

    expect(behavior(/Avisa antes de travar/)).toHaveAttribute(
      'aria-pressed',
      'false'
    );
    expect(behavior(/Pergunta antes de decidir/)).toBeEnabled();
  });

  it('só libera a autorização de publicação quando há texto', async () => {
    renderForm();

    expect(publicationSwitch()).toBeDisabled();
    expect(publicationSwitch()).toHaveAttribute('aria-checked', 'false');

    await userEvent.type(commentBox(), 'Bom trabalho.');
    await userEvent.click(publicationSwitch());
    expect(publicationSwitch()).toHaveAttribute('aria-checked', 'true');

    await userEvent.clear(commentBox());
    expect(publicationSwitch()).toBeDisabled();
    expect(publicationSwitch()).toHaveAttribute('aria-checked', 'false');
  });

  it('mostra os avisos de identidade, edição e exclusão de conta', () => {
    renderForm();

    expect(screen.getByText(FEEDBACK_NOTICES.identity)).toBeInTheDocument();
    expect(screen.getByText(FEEDBACK_NOTICES.noEdit)).toBeInTheDocument();
    expect(
      screen.getByText(FEEDBACK_NOTICES.accountDeletion)
    ).toBeInTheDocument();
  });

  it('pede confirmação e envia a avaliação', async () => {
    const { onSent } = renderForm();

    await userEvent.click(behavior(/Entrega o que assume/));
    await userEvent.type(commentBox(), '  Ótima colaboração.  ');
    await userEvent.click(publicationSwitch());
    await submitAndConfirm();

    await waitFor(() =>
      expect(mockedPost).toHaveBeenCalledWith('/feedback', {
        projectId: 'p1',
        toUserId: 'ana',
        attributes: ['ENTREGA_O_COMBINADO'],
        comment: 'Ótima colaboração.',
        publicationAllowed: true,
      })
    );
    await waitFor(() => expect(onSent).toHaveBeenCalled());
    expect(toast.success).toHaveBeenCalledWith('Avaliação de Ana enviada.');
  });

  it('envia avaliação sem comportamento e sem texto', async () => {
    renderForm();

    await submitAndConfirm();

    await waitFor(() =>
      expect(mockedPost).toHaveBeenCalledWith('/feedback', {
        projectId: 'p1',
        toUserId: 'ana',
        attributes: [],
        comment: undefined,
        publicationAllowed: false,
      })
    );
  });

  it('não envia quando a confirmação é cancelada', async () => {
    renderForm();

    await userEvent.click(
      screen.getByRole('button', { name: 'Enviar avaliação' })
    );
    await userEvent.click(
      await screen.findByRole('button', { name: 'Cancelar' })
    );

    expect(mockedPost).not.toHaveBeenCalled();
  });

  it('mostra a mensagem da API quando o envio falha', async () => {
    mockedPost.mockRejectedValue(new Error('Falhou'));
    const { onSent } = renderForm();

    await submitAndConfirm();

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('Erro ao enviar a avaliação.')
    );
    expect(onSent).not.toHaveBeenCalled();
  });
});
