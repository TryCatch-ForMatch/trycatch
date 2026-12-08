import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'sonner';
import { ReceivedFeedback } from '@/components/Dashboard/Feedback/ReceivedFeedback';
import { FEEDBACK_CONTACT_EMAIL } from '@/constants/feedback';
import { apiTryCatch } from '@/lib/axios/axiosTryCatch';
import type { ReceivedFeedbackProject } from '@/types/feedback.types';
import { createQueryWrapper } from '../../hooks/query-wrapper';

jest.mock('@/lib/axios/axiosTryCatch', () => ({
  apiTryCatch: { get: jest.fn(), post: jest.fn(), patch: jest.fn() },
}));

jest.mock('sonner', () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));

const mockedGet = apiTryCatch.get as jest.Mock;
const mockedPatch = apiTryCatch.patch as jest.Mock;

function project(
  overrides: Partial<ReceivedFeedbackProject> = {}
): ReceivedFeedbackProject {
  return {
    projectId: 'p1',
    projectName: 'Loja Solidária',
    windowClosesAt: '2026-12-15T12:00:00.000Z',
    status: 'RELEASED',
    releasedByRequest: false,
    receivedCount: 2,
    teammatesCount: 3,
    givenCount: 3,
    requiredToRelease: 3,
    remainingToRelease: 0,
    feedbacks: [],
    ...overrides,
  };
}

function renderReceived(projects: ReceivedFeedbackProject[]) {
  mockedGet.mockResolvedValue({ data: { data: projects } });
  const { Wrapper } = createQueryWrapper();
  render(<ReceivedFeedback />, { wrapper: Wrapper });
}

const projectCard = (name: string) => screen.findByRole('region', { name });

beforeEach(() => {
  jest.clearAllMocks();
  mockedPatch.mockResolvedValue({ data: {} });
});

describe('ReceivedFeedback', () => {
  it('mostra o carregamento enquanto busca', () => {
    mockedGet.mockReturnValue(new Promise(() => {}));
    const { Wrapper } = createQueryWrapper();
    render(<ReceivedFeedback />, { wrapper: Wrapper });

    expect(screen.getByText('Carregando avaliações...')).toBeInTheDocument();
  });

  it('mostra o erro e deixa tentar de novo', async () => {
    mockedGet.mockRejectedValueOnce(new Error('Falhou'));
    mockedGet.mockResolvedValueOnce({ data: { data: [] } });
    const { Wrapper } = createQueryWrapper();
    render(<ReceivedFeedback />, { wrapper: Wrapper });

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole('button', { name: 'Tentar de novo' })
    );

    expect(
      await screen.findByText(/Você ainda não recebeu avaliações/)
    ).toBeInTheDocument();
  });

  it('explica quando ainda não há avaliações', async () => {
    renderReceived([]);

    expect(
      await screen.findByText(/Você ainda não recebeu avaliações/)
    ).toBeInTheDocument();
  });

  it('antes da liberação, mostra só quantos faltam avaliar e o prazo', async () => {
    renderReceived([
      project({
        status: 'WAITING',
        remainingToRelease: 2,
        receivedCount: 1,
        feedbacks: [],
      }),
    ]);

    const card = await projectCard('Loja Solidária');
    expect(card).toHaveTextContent('Você recebeu 1 avaliação neste projeto.');
    expect(card).toHaveTextContent('Avalie mais 2 colegas até 15 de dezembro');
    expect(
      within(card).getByRole('link', { name: 'Avaliar a equipe' })
    ).toHaveAttribute('href', '/dashboard/feedbacks?aba=pendentes');
    expect(within(card).queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it('com o prazo encerrado, explica como pedir a liberação', async () => {
    renderReceived([project({ status: 'CLOSED', remainingToRelease: 1 })]);

    const card = await projectCard('Loja Solidária');
    expect(card).toHaveTextContent('O prazo para avaliar a equipe terminou');
    expect(
      within(card).getByRole('link', { name: FEEDBACK_CONTACT_EMAIL })
    ).toHaveAttribute('href', `mailto:${FEEDBACK_CONTACT_EMAIL}`);
  });

  it('depois da liberação, mostra comportamentos e textos', async () => {
    renderReceived([
      project({
        feedbacks: [
          {
            id: 'f1',
            attributes: ['APOIA_A_EQUIPE'],
            comment: 'Ajudou muito no deploy.',
            publishedByReceiver: false,
          },
          {
            id: 'f2',
            attributes: [],
            comment: null,
            publishedByReceiver: false,
          },
        ],
      }),
    ]);

    const card = await projectCard('Loja Solidária');
    expect(card).toHaveTextContent('Ajuda a equipe a avançar');
    expect(card).toHaveTextContent('Ajudou muito no deploy.');
    expect(card).toHaveTextContent(
      'Nenhum comportamento marcado nesta avaliação.'
    );
    // Só o item com texto pode ser denunciado.
    expect(
      within(card).getAllByRole('button', {
        name: 'Denunciar abuso ou desrespeito',
      })
    ).toHaveLength(1);
  });

  it('torna o texto público ou privado', async () => {
    renderReceived([
      project({
        feedbacks: [
          {
            id: 'f1',
            attributes: [],
            comment: 'Ajudou muito.',
            publishedByReceiver: false,
          },
          {
            id: 'f2',
            attributes: [],
            comment: 'Já publicado.',
            publishedByReceiver: true,
          },
        ],
      }),
    ]);

    const [privateText, publicText] = await screen.findAllByRole('group', {
      name: 'Quem vê este texto',
    });
    const option = (group: HTMLElement, name: string) =>
      within(group).getByRole('button', { name });

    expect(option(privateText, 'Privado')).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(option(publicText, 'Público')).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    // Clicar na opção já escolhida não faz nada.
    await userEvent.click(option(privateText, 'Privado'));
    expect(mockedPatch).not.toHaveBeenCalled();

    await userEvent.click(option(privateText, 'Público'));
    await waitFor(() =>
      expect(mockedPatch).toHaveBeenCalledWith('/feedback/f1/publication', {
        published: true,
      })
    );
    expect(toast.success).toHaveBeenCalledWith(
      'Texto publicado no seu portfólio.'
    );

    await userEvent.click(option(publicText, 'Privado'));
    await waitFor(() =>
      expect(mockedPatch).toHaveBeenCalledWith('/feedback/f2/publication', {
        published: false,
      })
    );
    expect(toast.success).toHaveBeenCalledWith(
      'Texto retirado do seu portfólio.'
    );
  });

  it('avisa quando a publicação falha', async () => {
    mockedPatch.mockRejectedValue(new Error('Falhou'));
    renderReceived([
      project({
        feedbacks: [
          {
            id: 'f1',
            attributes: [],
            comment: 'Ajudou muito.',
            publishedByReceiver: false,
          },
        ],
      }),
    ]);

    await userEvent.click(
      await screen.findByRole('button', { name: 'Público' })
    );

    await waitFor(() => expect(toast.error).toHaveBeenCalled());
  });
});
