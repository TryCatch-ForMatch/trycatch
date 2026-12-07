import { render, screen } from '@testing-library/react';
import FeedbackPage from '@/app/(private)/dashboard/feedbacks/page';

jest.mock('@/components/Dashboard/Feedback', () => ({
  PendingFeedback: () => <p>Lista de pendências</p>,
}));

describe('FeedbackPage', () => {
  it('mostra a seção Pendentes no lugar do aviso de "em desenvolvimento"', () => {
    render(<FeedbackPage />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Feedback' })
    ).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Pendentes' })).toHaveTextContent(
      'Lista de pendências'
    );
  });
});
