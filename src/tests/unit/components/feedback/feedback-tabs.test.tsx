import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FeedbackTabs } from '@/components/Dashboard/Feedback/FeedbackTabs';

const mockReplace = jest.fn();
let mockSearch = '';
let mockReceived: { receivedCount: number }[] = [];

jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace }),
  usePathname: () => '/dashboard/feedbacks',
  useSearchParams: () => new URLSearchParams(mockSearch),
}));

jest.mock('@/hooks/api/useFeedback', () => ({
  useReceivedFeedback: () => ({ projects: mockReceived }),
}));

jest.mock('@/components/Dashboard/Feedback/PendingFeedback', () => ({
  PendingFeedback: () => <p>Lista de pendências</p>,
}));

jest.mock('@/components/Dashboard/Feedback/ReceivedFeedback', () => ({
  ReceivedFeedback: () => <p>Lista de recebidas</p>,
}));

beforeEach(() => {
  jest.clearAllMocks();
  mockSearch = '';
  mockReceived = [];
});

describe('FeedbackTabs', () => {
  it('abre em Pendentes quando o endereço não escolhe a aba', () => {
    render(<FeedbackTabs />);

    expect(screen.getByRole('tab', { name: 'Pendentes' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    expect(screen.getByRole('tabpanel')).toHaveTextContent(
      'Lista de pendências'
    );
  });

  it('abre em Recebidos com ?aba=recebidos', () => {
    mockSearch = 'aba=recebidos';
    render(<FeedbackTabs />);

    expect(screen.getByRole('tabpanel')).toHaveTextContent(
      'Lista de recebidas'
    );
  });

  it('mantém Pendentes montada, só escondida, quando Recebidos está aberta', () => {
    mockSearch = 'aba=recebidos';
    render(<FeedbackTabs />);

    // Um envio de avaliação em andamento não perde o formulário ao trocar de aba.
    expect(screen.getByText('Lista de pendências')).not.toBeVisible();
  });

  it('ignora uma aba desconhecida no endereço', () => {
    mockSearch = 'aba=outra';
    render(<FeedbackTabs />);

    expect(screen.getByRole('tabpanel')).toHaveTextContent(
      'Lista de pendências'
    );
  });

  it('guarda a aba escolhida no endereço', async () => {
    render(<FeedbackTabs />);

    await userEvent.click(screen.getByRole('tab', { name: 'Recebidos' }));

    expect(mockReplace).toHaveBeenCalledWith(
      '/dashboard/feedbacks?aba=recebidos',
      { scroll: false }
    );
  });

  it('mostra quantas avaliações a pessoa recebeu, somando os projetos', () => {
    mockReceived = [{ receivedCount: 3 }, { receivedCount: 1 }];
    render(<FeedbackTabs />);

    expect(
      screen.getByRole('tab', { name: 'Recebidos (4 avaliações)' })
    ).toBeInTheDocument();
  });

  it('não mostra contagem quando não há avaliações', () => {
    render(<FeedbackTabs />);

    expect(screen.getByRole('tab', { name: 'Recebidos' })).toBeInTheDocument();
  });
});
