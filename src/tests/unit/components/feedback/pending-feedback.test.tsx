import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PendingFeedback } from '@/components/Dashboard/Feedback/PendingFeedback';
import { FEEDBACK_NOTICES } from '@/constants/feedback';
import {
  useIsSendingFeedback,
  usePendingFeedback,
} from '@/hooks/api/useFeedback';
import type { PendingFeedbackProject } from '@/types/feedback.types';

jest.mock('@/hooks/api/useFeedback', () => ({
  usePendingFeedback: jest.fn(),
  useIsSendingFeedback: jest.fn(),
}));

jest.mock('@/components/Dashboard/Feedback/FeedbackForm', () => ({
  FeedbackForm: ({
    teammate,
    onSent,
  }: {
    teammate: { name: string };
    onSent: () => void;
  }) => (
    <div>
      <p>Formulário de {teammate.name}</p>
      <button type="button" onClick={onSent}>
        Simular envio
      </button>
    </div>
  ),
}));

const mockedUsePending = usePendingFeedback as jest.Mock;
const mockedIsSending = useIsSendingFeedback as jest.Mock;

const project = (
  overrides: Partial<PendingFeedbackProject> = {}
): PendingFeedbackProject => ({
  projectId: 'p1',
  projectName: 'App de receitas',
  windowClosesAt: '2026-12-15T12:00:00.000Z',
  teammatesCount: 2,
  givenCount: 0,
  requiredToRelease: 2,
  remainingToRelease: 2,
  pending: [
    {
      id: 'ana',
      name: 'Ana Souza',
      avatar: null,
      stacks: ['Front-end', 'UX'],
    },
    { id: 'bia', name: 'Bia Lima', avatar: null, stacks: ['Back-end'] },
  ],
  ...overrides,
});

function mockState(state: Partial<ReturnType<typeof usePendingFeedback>>) {
  mockedUsePending.mockReturnValue({
    projects: [],
    isLoading: false,
    error: null,
    refetch: jest.fn(),
    ...state,
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  mockedIsSending.mockReturnValue(false);
});

describe('PendingFeedback', () => {
  it('mostra o carregamento', () => {
    mockState({ isLoading: true });

    render(<PendingFeedback />);

    expect(screen.getByText('Carregando avaliações...')).toBeInTheDocument();
  });

  it('mostra o erro e permite tentar de novo', async () => {
    const refetch = jest.fn();
    mockState({ error: new Error('Falhou'), refetch });

    render(<PendingFeedback />);

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Erro ao carregar as avaliações pendentes.'
    );
    await userEvent.click(
      screen.getByRole('button', { name: 'Tentar de novo' })
    );
    expect(refetch).toHaveBeenCalled();
  });

  it('avisa quando não há nada pendente, sem o aviso de prazo', () => {
    mockState({ projects: [] });

    render(<PendingFeedback />);

    expect(screen.getByText(/Nenhuma avaliação pendente/)).toBeInTheDocument();
    expect(screen.queryByText(FEEDBACK_NOTICES.window)).not.toBeInTheDocument();
  });

  it('mostra o aviso obrigatório, o projeto, o prazo e os colegas com as stacks', () => {
    mockState({ projects: [project()] });

    render(<PendingFeedback />);

    expect(screen.getByRole('note')).toHaveTextContent(FEEDBACK_NOTICES.window);
    expect(
      screen.getByRole('heading', { name: 'App de receitas' })
    ).toBeInTheDocument();
    expect(screen.getByText('Avalie até 15 de dezembro')).toBeInTheDocument();
    expect(screen.getByText('Ana Souza')).toBeInTheDocument();
    expect(screen.getByText('UX')).toBeInTheDocument();
    expect(screen.getByText('Back-end')).toBeInTheDocument();
  });

  it.each([
    [2, 'Faltam 2 avaliações para você ver as que recebeu neste projeto.'],
    [1, 'Falta 1 avaliação para você ver as que recebeu neste projeto.'],
    [
      0,
      'Você já avaliou o suficiente para ver as avaliações que recebeu neste projeto.',
    ],
  ])(
    'com %i avaliações faltando, explica a liberação em texto',
    (remainingToRelease, message) => {
      mockState({ projects: [project({ remainingToRelease })] });

      render(<PendingFeedback />);

      expect(screen.getByText(message)).toBeInTheDocument();
      expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    }
  );

  it('abre o formulário de um colega por vez e fecha depois do envio', async () => {
    mockState({ projects: [project()] });

    render(<PendingFeedback />);

    const evaluateAna = screen.getByRole('button', { name: 'Avaliar Ana' });
    await userEvent.click(evaluateAna);
    expect(screen.getByText('Formulário de Ana Souza')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Fechar' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );

    await userEvent.click(screen.getByRole('button', { name: 'Avaliar Bia' }));
    expect(
      screen.queryByText('Formulário de Ana Souza')
    ).not.toBeInTheDocument();
    expect(screen.getByText('Formulário de Bia Lima')).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole('button', { name: 'Simular envio' })
    );
    expect(
      screen.queryByText('Formulário de Bia Lima')
    ).not.toBeInTheDocument();
  });

  it('fecha o formulário pelo mesmo botão', async () => {
    mockState({ projects: [project()] });

    render(<PendingFeedback />);

    await userEvent.click(screen.getByRole('button', { name: 'Avaliar Ana' }));
    await userEvent.click(screen.getByRole('button', { name: 'Fechar' }));

    expect(
      screen.queryByText('Formulário de Ana Souza')
    ).not.toBeInTheDocument();
  });

  it('mantém um formulário aberto por vez mesmo entre projetos diferentes', async () => {
    mockState({
      projects: [
        project(),
        project({
          projectId: 'p2',
          projectName: 'Site da ONG',
          pending: [
            { id: 'caio', name: 'Caio Melo', avatar: null, stacks: ['QA'] },
          ],
        }),
      ],
    });

    render(<PendingFeedback />);

    await userEvent.click(screen.getByRole('button', { name: 'Avaliar Ana' }));
    await userEvent.click(screen.getByRole('button', { name: 'Avaliar Caio' }));

    expect(
      screen.queryByText('Formulário de Ana Souza')
    ).not.toBeInTheDocument();
    expect(screen.getByText('Formulário de Caio Melo')).toBeInTheDocument();
  });

  it('não deixa fechar nem trocar de formulário durante um envio', async () => {
    mockState({ projects: [project()] });
    const { rerender } = render(<PendingFeedback />);

    await userEvent.click(screen.getByRole('button', { name: 'Avaliar Ana' }));

    mockedIsSending.mockReturnValue(true);
    rerender(<PendingFeedback />);

    expect(screen.getByRole('button', { name: 'Fechar' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Avaliar Bia' })).toBeDisabled();
    expect(screen.getByText('Formulário de Ana Souza')).toBeInTheDocument();
  });
});
