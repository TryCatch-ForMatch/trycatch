import { render, screen } from '@testing-library/react';
import FeedbackPage from '@/app/(private)/dashboard/feedbacks/page';

jest.mock('@/components/Dashboard/Feedback', () => ({
  FeedbackTabs: () => <p>Abas de feedback</p>,
}));

describe('FeedbackPage', () => {
  it('mostra o título e as abas Pendentes e Recebidos', () => {
    render(<FeedbackPage />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Feedback' })
    ).toBeInTheDocument();
    expect(screen.getByText('Abas de feedback')).toBeInTheDocument();
  });
});
