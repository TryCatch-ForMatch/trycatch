import { render, screen } from '@testing-library/react';
import { FeedbackSummaryCard } from '@/components/Dashboard/Feedback/FeedbackSummaryCard';
import type { FeedbackSummary } from '@/lib/feedback-summary.service';

const summary = (
  overrides: Partial<FeedbackSummary> = {}
): FeedbackSummary => ({
  receivedCount: 6,
  receivedProjects: 2,
  givenCount: 7,
  givenProjects: 3,
  hasWaiting: false,
  closedProjects: 0,
  showFeedback: true,
  portfolioPublic: true,
  ...overrides,
});

describe('FeedbackSummaryCard', () => {
  it('não mostra nada para quem nunca participou de projeto concluído', () => {
    const { container } = render(<FeedbackSummaryCard summary={null} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('mostra as contagens em texto completo, numa região com nome', () => {
    render(<FeedbackSummaryCard summary={summary()} />);

    const card = screen.getByRole('region', { name: 'Seu feedback' });
    expect(card).toHaveTextContent('Você recebeu 6 avaliações em 2 projetos.');
    expect(card).toHaveTextContent('Você avaliou 7 colegas em 3 projetos.');
  });

  it('usa o singular com uma avaliação, um colega e um projeto', () => {
    render(
      <FeedbackSummaryCard
        summary={summary({
          receivedCount: 1,
          receivedProjects: 1,
          givenCount: 1,
          givenProjects: 1,
        })}
      />
    );

    expect(
      screen.getByText('Você recebeu 1 avaliação em 1 projeto.')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Você avaliou 1 colega em 1 projeto.')
    ).toBeInTheDocument();
  });

  it('avisa quando ainda não recebeu avaliações e esconde as enviadas se não há', () => {
    render(
      <FeedbackSummaryCard
        summary={summary({
          receivedCount: 0,
          receivedProjects: 0,
          givenCount: 0,
          givenProjects: 0,
        })}
      />
    );

    expect(
      screen.getByText('Você ainda não recebeu avaliações.')
    ).toBeInTheDocument();
    expect(screen.queryByText(/Você avaliou/)).not.toBeInTheDocument();
  });

  it('antes da liberação, pede para avaliar a equipe', () => {
    render(<FeedbackSummaryCard summary={summary({ hasWaiting: true })} />);

    expect(
      screen.getByText('Avalie a sua equipe para ver o que recebeu.')
    ).toBeInTheDocument();
  });

  it('com o prazo encerrado, explica como pedir a liberação', () => {
    render(<FeedbackSummaryCard summary={summary({ closedProjects: 1 })} />);

    expect(
      screen.getByText(/Em um projeto, o prazo para avaliar a equipe terminou/)
    ).toHaveTextContent(
      'Para ver o que recebeu, peça a liberação pelo e-mail contato@trycatch.app.br, explicando o motivo.'
    );
    expect(
      screen.getByRole('link', { name: 'contato@trycatch.app.br' })
    ).toHaveAttribute('href', 'mailto:contato@trycatch.app.br');
  });

  it('com o prazo encerrado em mais de um projeto, diz quantos', () => {
    render(<FeedbackSummaryCard summary={summary({ closedProjects: 2 })} />);

    expect(
      screen.getByText(/Em 2 projetos, o prazo para avaliar a equipe terminou/)
    ).toBeInTheDocument();
  });

  it('não mostra os avisos de liberação quando tudo foi liberado', () => {
    render(<FeedbackSummaryCard summary={summary()} />);

    expect(screen.queryByText(/Avalie a sua equipe/)).not.toBeInTheDocument();
    expect(screen.queryByText(/o prazo/)).not.toBeInTheDocument();
  });

  it('leva para a aba Recebidos', () => {
    render(<FeedbackSummaryCard summary={summary()} />);

    expect(
      screen.getByRole('link', { name: 'Ver meus feedbacks' })
    ).toHaveAttribute('href', '/dashboard/feedbacks?aba=recebidos');
  });

  it.each([
    [true, true, 'Seu feedback aparece no seu portfólio público.'],
    [false, true, 'Seu feedback não aparece no seu portfólio.'],
    [true, false, 'Seu portfólio está privado.'],
    [false, false, 'Seu portfólio está privado.'],
  ])(
    'showFeedback=%s e portfolioPublic=%s: "%s"',
    (showFeedback, portfolioPublic, text) => {
      render(
        <FeedbackSummaryCard
          summary={summary({ showFeedback, portfolioPublic })}
        />
      );

      expect(screen.getByText(new RegExp(text))).toBeInTheDocument();
      expect(
        screen.getByRole('link', { name: 'Configurar portfólio' })
      ).toHaveAttribute('href', '/dashboard/portfolio');
    }
  );

  it('nunca mostra barra de progresso', () => {
    render(<FeedbackSummaryCard summary={summary({ hasWaiting: true })} />);

    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });
});
